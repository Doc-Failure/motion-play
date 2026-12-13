import {expect,test,openApp,completeReadyGate,hideAndRestoreTab} from './fixtures'

test('keyboard and pointer hops cross traffic, reach the pond and unlock faster traffic',async({page,installMockCamera})=>{
  test.setTimeout(60000)
  await page.addInitScript(()=>Object.assign(window,{__testClockInstalled:true}))
  await page.clock.install({time:new Date('2030-01-01T00:00:00Z')})
  await page.clock.pauseAt(new Date('2030-01-01T00:01:00Z'))
  await installMockCamera({denied:true})
  await openApp(page,'#/catalog')
  await page.getByRole('link',{name:'Play Puddle Crossing'}).click()
  await page.getByRole('button',{name:'1 player',exact:true}).click()
  await page.getByRole('button',{name:'Play without camera'}).click()
  await expect(page.getByLabel('Puddle Crossing movement demonstration')).toBeVisible()
  await completeReadyGate(page)
  await page.clock.runFor(3010)
  const game=page.locator('.crossing-game'), lane=page.getByRole('group',{name:'Player 1 Puddle Crossing play area'})
  const elapsed=Number(await game.getAttribute('data-elapsed'))
  expect(elapsed).toBeLessThan(300)
  await page.clock.runFor(300-elapsed)
  for(let row=1;row<=8;row++){
    if(row%2)await lane.press('ArrowUp')
    else await page.getByRole('button',{name:'Player 1 hop up'}).click()
    await page.clock.runFor(300)
    await expect(lane).toHaveAttribute('data-row',String(row))
    if(row===4){
      await page.screenshot({path:test.info().outputPath('solo-median.png')})
      await hideAndRestoreTab(page)
      await page.getByRole('button',{name:'Resume round'}).click()
    }
  }
  const results=page.getByRole('dialog',{name:'Puddle Crossing results'})
  await expect(results).toContainText('P1 · 8/8 rows · At the pond · 11 pts')
  await results.getByRole('button',{name:/Next level/}).click()
  await expect(page.locator('.arcade-goal')).toContainText('Level 2')
  await page.clock.runFor(3050)
  await expect(lane).toHaveAttribute('data-row','0')
})

test('four ducklings have independent controls, assets and mirrored wrist ownership',async({page,installMockCamera})=>{
  await installMockCamera({person:true})
  const tracker=`window.createLocalPoseTracker=async()=>({close(){},detect:()=>Array.from({length:4},(_,i)=>{
    const x=1-(i+.5)/4,shift=i===3&&parent.document.body.dataset.crossSwipe ? -.07:0
    const p=Array.from({length:33},()=>({x:0,y:0,visibility:0}))
    p[11]={x:x-.02,y:.43,visibility:1};p[12]={x:x+.02,y:.43,visibility:1}
    p[13]={x,y:.55,visibility:1};p[15]={x:x+shift,y:.65,visibility:1};return p
  })})`
  await openApp(page,'#/camera/puddle-crossing',()=>page.route('**/pose/tracker.js',r=>r.fulfill({contentType:'text/javascript',body:tracker})))
  await page.getByRole('button',{name:'4 players',exact:true}).click()
  await completeReadyGate(page)
  await expect(page.locator('.game-tools[data-phase=playing]')).toBeVisible({timeout:9000})
  const lanes=page.locator('.crossing-boards [role=group]')
  await page.waitForTimeout(500)
  await page.evaluate(()=>{document.body.dataset.crossSwipe='right'})
  await expect(lanes.nth(3)).toHaveAttribute('data-column','3')
  for(let i=0;i<3;i++)await expect(lanes.nth(i)).toHaveAttribute('data-column','2')
  await page.setViewportSize({width:840,height:640})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.getByRole('button',{name:'Player 2 hop left'}).click()
  await expect(lanes.nth(1)).toHaveAttribute('data-column','1')
  await page.screenshot({path:test.info().outputPath('four-player.png')})
  await page.setViewportSize({width:390,height:844})
  await page.screenshot({path:test.info().outputPath('four-player-narrow.png')})
  await expect.poll(()=>page.locator('.crossing-controls button').evaluateAll(buttons=>buttons.flatMap(b=>{
    const rect=b.getBoundingClientRect()
    const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
    return b.contains(hit) ? [] : [b.getAttribute('aria-label')+' covered by '+hit?.className]
  }))).toEqual([])
  const images=await page.locator('.crossing-course image').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.getAttribute('href')!))])
  for(const path of images)expect(await page.evaluate(async url=>{const i=new Image();i.src=url;await i.decode();return i.naturalWidth},path)).toBeGreaterThan(50)
})
