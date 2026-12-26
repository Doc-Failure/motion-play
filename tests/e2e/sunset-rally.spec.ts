import {completeReadyGate,expect,hideAndRestoreTab,openApp,test} from './fixtures'
import {makeCourse,routes} from '../../src/minigames/sunset-rally/RallyModel'

test('drive five routes, pause, collect triples and replay the final race',async({page,installMockCamera})=>{
  test.setTimeout(90000)
  await page.addInitScript(()=>Object.assign(window,{__testClockInstalled:true}))
  await page.clock.install({time:new Date('2030-01-01T00:00:00Z')})
  await page.clock.pauseAt(new Date('2030-01-01T00:01:00Z'))
  await installMockCamera({denied:true})
  await openApp(page,'#/catalog')
  await page.getByRole('link',{name:'Play Sunset Rally'}).click()
  await page.getByRole('button',{name:'1 player',exact:true}).click()
  await page.getByRole('button',{name:'Play without camera'}).click()
  await expect(page.getByLabel('Sunset Rally movement demonstration')).toBeVisible()
  await completeReadyGate(page)
  const game=page.locator('.rally-game')
  const board=game.getByRole('group',{name:/Sunset Rally play area/})
  const results=game.getByRole('dialog',{name:'Sunset Rally results'})
  for(let level=1;level<=routes.length;level++){
    const rows=makeCourse(level)
    await page.clock.fastForward(3100)
    await page.clock.runFor(35)
    await expect(game).toHaveAttribute('data-phase','playing')
    await expect(board).toHaveAttribute('data-stars','0')
    await expect(page.locator('.arcade-goal')).toContainText('Level '+level)
    const advance=async(ms:number)=>{
      const remaining=ms-Number(await game.getAttribute('data-elapsed'))
      await page.clock.fastForward(remaining)
      await page.clock.runFor(22)
    }
    await advance(1500)
    await page.screenshot({path:test.info().outputPath('route-'+level+'.png')})
    for(const [i,row] of rows.entries()){
      if(level===1&&i===1)await page.keyboard.press('ArrowLeft')
      else await board.getByRole('button',{name:'Player 1 steer '+['left','center','right'][row.star+1]}).press('Enter')
      await advance(row.at+70)
      await expect(board).toHaveAttribute('data-stars',String(i+1))
      if(i===2 && level===1){
        await expect(page.locator('.round-hud__scores dd')).toHaveText('20')
        await hideAndRestoreTab(page)
        await page.clock.fastForward(6000)
        await page.getByRole('button',{name:'Resume round'}).press('Enter')
        await expect(board).toHaveAttribute('data-stars','3')
      }
    }
    await advance(45200)
    await expect(results).toContainText(routes[level-1]+' finish!')
    await expect(results).toContainText(rows.length+' stars · 0 bumps')
    if(level<routes.length)await results.getByRole('button',{name:/Next level/}).press('Enter')
  }
  await expect(results).toContainText('All 5 levels complete!')
  await expect(results.getByRole('button',{name:/Next level/})).toHaveCount(0)
  await page.clock.runFor(400)
  await page.screenshot({path:test.info().outputPath('finish.png')})
  await results.getByRole('button',{name:'Play again'}).press('Enter')
  await completeReadyGate(page)
  await page.clock.fastForward(3300)
  await expect(board).toHaveAttribute('data-stars','0')
  await expect(game.locator('.round-hud__scores dd')).toHaveText('0')
})

test('four drivers have independent mirrored steering, keyboard and lane buttons',async({page,installMockCamera})=>{
  await installMockCamera({person:true})
  const tracker=`window.createLocalPoseTracker=async()=>({close(){},detect:()=>Array.from({length:4},(_,i)=>{
    const x=1-(i+.5)/4-(i===3?Number(parent.document.body.dataset.lean||0):0)
    const p=Array.from({length:33},()=>({x,y:.5,visibility:0,presence:1}))
    for(const [id,dx,y] of [[11,-.025,.4],[12,.025,.4],[23,-.02,.65],[24,.02,.65]])
      p[id]={x:x+dx,y,visibility:1,presence:1}
    return p
  })})`
  await openApp(page,'#/camera/sunset-rally',()=>page.route('**/pose/tracker.js',r=>r.fulfill({contentType:'text/javascript',body:tracker})))
  await page.getByRole('button',{name:'4 players',exact:true}).click()
  await completeReadyGate(page)
  const boards=page.locator('.rally-boards [role=group]')
  await expect(page.locator('.rally-game')).toHaveAttribute('data-phase','playing',{timeout:8500})
  for(const direction of [1,-1,0]){
    await page.evaluate(n=>{document.body.dataset.lean=String(n*.05)},direction)
    await expect(boards.nth(3)).toHaveAttribute('data-lane',String(direction))
    for(let i=0;i<3;i++)await expect(boards.nth(i)).toHaveAttribute('data-lane','0')
  }
  await page.keyboard.press('a')
  await expect(boards.nth(1)).toHaveAttribute('data-lane','-1')
  await page.getByRole('button',{name:'Player 3 steer right'}).click()
  await expect(boards.nth(2)).toHaveAttribute('data-lane','1')
  await page.screenshot({path:test.info().outputPath('rally-four.png')})
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(()=>page.locator('.rally-steer button').evaluateAll(all=>all.filter(b=>{
    const r=b.getBoundingClientRect()
    return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }).length)).toBe(12)
  await page.screenshot({path:test.info().outputPath('rally-four-narrow.png')})
})
