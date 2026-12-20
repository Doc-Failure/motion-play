import type { Page } from '@playwright/test'
import { courseFor } from '../../src/minigames/moon-gate-run/course'
import { FLIGHT_MS } from '../../src/minigames/moon-gate-run/contact'
import { test, expect, openApp, completeReadyGate } from './fixtures'

// A contrasting underlay exposes cracks in the rendered road, even when
// the normal background is a similar colour. Sample through the final row.
async function checkRoad(page:Page) {
  const underlay=await page.addStyleTag({content:'.gate-road{background:linear-gradient(transparent 86%,#ff00ff 86%)}'})
  try {
    const png=await page.locator('.gate-run').screenshot({scale:'css'})
    const gaps=await page.evaluate(async data=>{
      const image=new Image()
      image.src='data:image/png;base64,'+data
      await image.decode()
      const canvas=document.createElement('canvas')
      canvas.width=image.width
      canvas.height=image.height
      const ctx=canvas.getContext('2d')!
      ctx.drawImage(image,0,0)
      const top=Math.ceil(image.height*.86)+2
      const rgba=ctx.getImageData(0,top,image.width,image.height-top).data
      for(let i=0;i<rgba.length;i+=4){
        if(rgba[i]>220 && rgba[i+1]<40 && rgba[i+2]>220)
          return {x:i/4%image.width,y:top+Math.floor(i/4/image.width)}
      }
      return null
    },png.toString('base64'))
    expect(gaps).toBeNull()
  } finally { await underlay.evaluate(el=>el.parentNode?.removeChild(el)) }
}

test('a measured torso rise jumps and a mirrored camera swat hits the visible ninja', async ({page,installMockCamera}) => {
  await installMockCamera({person:true})
  await openApp(page,'#/catalog',async () => {
    await page.route('**/pose/tracker.js', r=>r.fulfill({contentType:'text/javascript',body:`
      window.createLocalPoseTracker=async()=>({close(){},detect(){
        const rise=parent.document.body.dataset.jumping==='yes'?.10:0;
        const p=Array.from({length:33},()=>({x:.5,y:.5,visibility:0,presence:1}));
        for(const [id,x,y] of [[0,.50,.25],[7,.48,.25],[8,.52,.25],[11,.46,.4],[12,.54,.4],[23,.47,.65],[24,.53,.65]])
          p[id]={x,y:y-rise,visibility:1,presence:1};
        return [p];
      }})`}))
  })
  await page.getByRole('link',{name:'Play Moon Gate Run'}).click()
  await page.getByRole('button',{name:'1 player',exact:true}).click()
  await expect(page.getByLabel('Moon Gate Run movement demonstration')).toBeVisible()
  await completeReadyGate(page)
  const foe=page.getByRole('button',{name:/Swat Player 1 Lantern Runner/}).first()
  await expect(foe).toBeVisible({timeout:8000})
  await page.evaluate(()=>{document.body.dataset.jumping='yes'})
  await expect(page.locator('.gate-runner')).toHaveAttribute('data-airborne','true',{timeout:2000})
  const ninja=(await foe.boundingBox())!
  const video=(await page.getByLabel('Mirrored live camera during gameplay').boundingBox())!
  await page.evaluate(({x,y})=>{
    const canvas=(window as typeof window&{__cameraFixture:HTMLCanvasElement}).__cameraFixture
    const c=canvas.getContext('2d')!
    c.fillStyle='#fff';c.fillRect((x-.05)*canvas.width,(y-.05)*canvas.height,.1*canvas.width,.1*canvas.height)
  },{x:1-(ninja.x+ninja.width/2-video.x)/video.width,y:(ninja.y+ninja.height/2-video.y)/video.height})
  await expect(page.locator('.gate-run header dd').first()).toHaveText('10')
  await page.screenshot({path:test.info().outputPath('trail.png')})
})

test('four runners cross the river, swat Thunder Oni, and replay from the ready gate', async ({page,installMockCamera})=>{
  test.setTimeout(100000)
  await page.setViewportSize({width:930,height:720})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.addInitScript(()=>Object.assign(window,{__testClockInstalled:true}))
  await page.clock.install({time:new Date('2030-01-01T00:00:00Z')})
  await page.clock.pauseAt(new Date('2030-01-01T00:01:00Z'))
  await installMockCamera({denied:true})
  await openApp(page,'#/camera/moon-gate-run')
  await page.getByRole('button',{name:'4 players',exact:true}).click()
  await page.getByRole('button',{name:'Play without camera'}).click()
  await completeReadyGate(page)
  await page.clock.fastForward(3900)
  await expect(page.locator('.gate-jump:enabled')).toHaveCount(4)
  const lane=page.getByRole('group',{name:'Player 4 Moon Gate Run play area'})
  const firstFoe=lane.locator('.gate-foe:enabled')
  await expect(firstFoe).toBeVisible()
  await firstFoe.focus()
  await expect(firstFoe).toBeFocused()
  await page.keyboard.press('Enter')
  await page.clock.runFor(90)
  await expect(lane.locator('.gate-shuriken')).toHaveCSS('rotate','0deg')
  await expect(page.locator('.gate-shuriken')).toHaveCount(1)
  await page.getByRole('button',{name:'Jump Player 2'}).focus()
  await page.keyboard.press('Space')
  await page.clock.runFor(90)
  await expect(page.locator('.gate-runner').nth(1)).toHaveAttribute('data-airborne','true')
  await page.setViewportSize({width:390,height:844})
  await expect.poll(()=>page.locator('.gate-jump').evaluateAll(buttons=>buttons.every(b=>{
    const r=b.getBoundingClientRect()
    return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }))).toBe(true)
  await page.screenshot({path:test.info().outputPath('four-player-narrow.png')})
  await checkRoad(page)
  await page.setViewportSize({width:930,height:720})
  await page.getByRole('button',{name:'Pause',exact:true}).click()
  const remaining=await page.locator('.round-hud__clock dd').textContent()
  await page.clock.fastForward(6000)
  await expect(page.getByRole('dialog',{name:'Moon Gate Run paused'})).toBeVisible()
  await expect(page.locator('.round-hud__clock dd')).toHaveText(remaining!)
  await page.getByRole('button',{name:'Resume round'}).click()
  const stages=new Set<string>()
  let sawCauseway=false
  const firstCourse=courseFor(1)
  for(let n=0;n<(firstCourse.duration+2000)/220;n++){
    const stage=await page.evaluate(()=>{
      const label=document.querySelector('.gate-route strong')?.textContent
      document.querySelectorAll<HTMLButtonElement>('.gate-foe:enabled,.gate-jump:enabled').forEach(button=>{
        if(button.classList.contains('gate-foe') || button.textContent?.includes('!'))button.click()
      })
      return label
    })
    if (!stage) break
    if (stage.endsWith('Broken Causeway') && !sawCauseway) {
      const waters=lane.getByRole('img',{name:'Stream to jump'})
      if (await waters.count()) {
        // Let the first channel scroll fully into view before capturing the crossing.
        await page.clock.runFor(1800)
        await expect(waters.first()).toBeVisible()
        await page.screenshot({path:test.info().outputPath('broken-causeway.png')})
        await checkRoad(page)
        sawCauseway=true
      }
    }
    stages.add(stage)
    await page.clock.fastForward(220)
  }
  expect(sawCauseway).toBe(true)
  expect(stages.size).toBe(courseFor(1).stages.length+1)
  await expect(page.getByRole('heading',{name:'Moon Gate cleared!'})).toBeVisible()
  await expect(page.locator('.battle-results p').filter({hasText:'Thunder Oni defeated'})).toHaveCount(4)
  await expect.poll(()=>page.locator('.battle-results').evaluate(dialog=>dialog.scrollHeight-dialog.clientHeight)).toBeLessThan(2)
  await page.screenshot({path:test.info().outputPath('four-results.png')})
  await page.getByRole('button',{name:'Play again',exact:true}).click()
  await expect(page.getByLabel('Players ready check',{exact:true})).toBeVisible()
  await expect(page.getByLabel('Choose course')).toContainText('Level 1/7')
  await page.getByRole('button',{name:'Next unlocked course'}).click()
  await expect(page.getByLabel('Choose course')).toContainText('River of Stars')
  await expect(page.getByRole('button',{name:'Next unlocked course',includeHidden:true})).toBeDisabled()
  await page.screenshot({path:test.info().outputPath('ready.png')})
  await completeReadyGate(page)
  await page.clock.fastForward(3400)
  await expect(page.locator('.gate-route')).toContainText('Level 2/7')
})

test('plays the drawn strides, impact, opening gate and full boss collapse on the round clock',async({page,installMockCamera})=>{
  test.setTimeout(65000)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.addInitScript(()=>Object.assign(window,{__testClockInstalled:true}))
  await page.clock.install({time:new Date('2030-01-01T00:00:00Z')})
  await page.clock.pauseAt(new Date('2030-01-01T00:01:00Z'))
  await installMockCamera({denied:true})
  await openApp(page,'#/camera/moon-gate-run')
  await page.getByRole('button',{name:'1 player',exact:true}).click()
  await page.getByRole('button',{name:'Play without camera'}).click()
  await completeReadyGate(page)
  await page.clock.runFor(3120)
  const runner=page.locator('.gate-runner [data-sheet]').first()
  const frames=new Set<string|null>()
  for(let i=0;i<9;i++){
    frames.add(await runner.getAttribute('data-frame'))
    await page.clock.runFor(80)
  }
  expect(frames.size).toBe(6)
  await expect(runner).toHaveCSS('background-image',/animation\/leaf.webp/)
  await page.locator('.gate-foe:enabled').press('Enter')
  await expect(runner).toHaveAttribute('data-sprite','throw')
  const star=page.locator('.gate-shuriken')
  const center=async(locator:typeof star)=>{
    const box=(await locator.boundingBox())!
    return {x:box.x+box.width/2,y:box.y+box.height/2}
  }
  const start=await center(star)
  const character=(await runner.boundingBox())!
  expect(start.x).toBeGreaterThan(character.x+character.width*.7)
  expect(start.x).toBeLessThan(character.x+character.width)
  await page.clock.runFor(112)
  const mid=await center(star)
  expect(mid.x).toBeGreaterThan(start.x)
  expect(mid.x).toBeLessThan((await center(page.locator('.gate-foe:enabled'))).x)
  await expect(page.locator('.gate-run header dd').first()).toHaveText('0')
  await page.screenshot({path:test.info().outputPath('shuriken-flight.png')})
  await page.clock.runFor(112)
  await expect(star).toHaveCount(0)
  await expect(page.locator('[data-sprite="hit-burst"]')).toBeVisible()
  await page.screenshot({path:test.info().outputPath('drawn-swat.png')})
  const course=courseFor(1)
  const bridge=course.platforms.find(p=>p.art==='bridge')!
  const distance=Number(await page.getByLabel('Distance to Moon Gate').getAttribute('value'))
  await page.clock.fastForward(Math.round((bridge.start-distance)/course.pace)-350)
  await page.getByRole('button',{name:'Jump Player 1'}).press('Enter')
  await page.clock.fastForward(1450)
  const contact=await page.locator('.gate-platform[data-sheet="bridge"]').evaluate(async deck=>{
    const foot=document.querySelector<HTMLElement>('.gate-runner [data-sheet="leaf"]')!
    const read=async(element:Element,columns:number,rows:number)=>{
      const url=getComputedStyle(element).backgroundImage.slice(5,-2)
      const image=new Image()
      image.src=url
      await image.decode()
      const canvas=document.createElement('canvas')
      canvas.width=image.width/columns
      canvas.height=image.height/rows
      const ctx=canvas.getContext('2d')!
      const frame=Number(element.getAttribute('data-frame'))
      ctx.drawImage(image,-(frame%columns)*canvas.width,-Math.floor(frame/columns)*canvas.height)
      return {data:ctx.getImageData(0,0,canvas.width,canvas.height).data,w:canvas.width,h:canvas.height}
    }
    const beam=await read(deck,4,1), scout=await read(foot,6,4)
    const b=deck.getBoundingClientRect(), r=foot.getBoundingClientRect()
    const x=Math.floor((r.x+r.width/2-b.x)/b.width*beam.w)
    let top=0, bottom=scout.h-1
    while(top<beam.h && beam.data[(top*beam.w+x)*4+3]<128)top++
    while(bottom>0 && !Array.from({length:scout.w},(_,i)=>scout.data[(bottom*scout.w+i)*4+3]).some(a=>a>=128))bottom--
    const lane=deck.closest('.gate-lane')!.getBoundingClientRect()
    const ground=lane.top+lane.height*.86
    const supports=[.15,.85].map(fraction=>{
      const column=Math.floor(beam.w*fraction)
      let y=beam.h-1
      while(y>0 && beam.data[(y*beam.w+column)*4+3]<128)y--
      return ground-(b.top+b.height*(y+1)/beam.h)
    })
    return {supports,footGap:b.y+b.height*top/beam.h-(r.y+r.height*(bottom+1)/scout.h)}
  })
  expect(Math.abs(contact.footGap)).toBeLessThan(3)
  for(const gap of contact.supports)expect(gap).toBeLessThan(1)
  await checkRoad(page)
  await page.screenshot({path:test.info().outputPath('bridge-contact.png')})
  const boss=page.locator('.gate-foe[data-boss=true]:enabled')
  for(let n=0;n<(courseFor(1).gateTime+1500)/260 && !await boss.count();n++){
    await page.locator('.gate-foe:enabled,.gate-jump:enabled').evaluateAll(nodes=>nodes.forEach(node=>{
      if(node.classList.contains('gate-foe') || node.textContent?.includes('!'))(node as HTMLButtonElement).click()
    }))
    await page.clock.fastForward(260)
  }
  await expect(boss).toBeVisible()
  await checkRoad(page)
  await expect(page.locator('[data-sprite="gate-closed"]')).toBeVisible()
  for(let n=0;n<7;n++){
    await boss.press('Enter');await page.clock.fastForward(260)
  }
  await boss.press('Enter')
  await page.clock.fastForward(FLIGHT_MS+16)
  const collapse=page.locator('.gate-foe [data-sprite="collapse"]')
  await expect(collapse).toHaveAttribute('data-frame','10')
  await page.clock.fastForward(350)
  await expect(collapse).toHaveAttribute('data-frame','12')
  await page.clock.fastForward(400)
  await expect(collapse).toHaveAttribute('data-frame','14')
  await expect(page.locator('[data-sprite="gate-opening"]')).toHaveAttribute('data-frame','3')
  await expect(runner).toHaveAttribute('data-sprite','celebrate')
  await expect(page.getByRole('dialog',{name:'Moon Gate Run results'})).toHaveCount(0)
  await page.screenshot({path:test.info().outputPath('drawn-finale.png')})
  await checkRoad(page)
  await page.clock.fastForward(650)
  await expect(page.getByRole('heading',{name:'Moon Gate cleared!'})).toBeVisible()
  await page.getByRole('button',{name:/Next level · River of Stars/}).click()
  await page.clock.fastForward(3400)
  await expect(page.locator('.gate-route')).toContainText('Level 2/7')
  await expect(page.getByLabel('Players ready check',{exact:true})).toHaveCount(0)
})

test('resumes an unlocked final course, fights all three creatures and finishes the campaign',async({page,installMockCamera})=>{
  test.setTimeout(95000)
  await page.addInitScript(()=>{
    Object.assign(window,{__testClockInstalled:true})
    localStorage.setItem('motion-play:moon-gate-run:unlocked:1','7')
  })
  await page.clock.install({time:new Date('2030-01-01T00:00:00Z')})
  await page.clock.pauseAt(new Date('2030-01-01T00:01:00Z'))
  await installMockCamera({denied:true})
  await openApp(page,'#/camera/moon-gate-run')
  await page.getByRole('button',{name:'1 player',exact:true}).click()
  await page.getByRole('button',{name:'Play without camera'}).click()
  const choice=page.getByLabel('Choose course')
  await expect(choice).toContainText('Level 7/7')
  await page.getByRole('button',{name:'Previous course'}).click()
  await expect(choice).toContainText('Level 6/7')
  await page.getByRole('button',{name:'Next unlocked course'}).click()
  await completeReadyGate(page)
  await page.clock.fastForward(4200)
  await expect(page.locator('.gate-route')).toContainText('Moon Eclipse')
  await page.keyboard.press('x')
  await page.clock.fastForward(100)
  await expect(page.locator('.gate-shuriken')).toHaveCount(1)
  await page.keyboard.press('ArrowUp')
  await page.clock.fastForward(100)
  await expect(page.locator('.gate-runner')).toHaveAttribute('data-airborne','true')
  const seen=new Set<string>()
  for(let n=0;n<courseFor(7).duration/250;n++){
    const current=await page.evaluate(()=>{
      if(!document.querySelector('.gate-route'))return 'done'
      const enemy=document.querySelector('.gate-foe:enabled [data-sprite]')?.getAttribute('data-sprite')
      document.querySelector<HTMLButtonElement>('.gate-swat:enabled')?.click()
      document.querySelector<HTMLButtonElement>('.gate-jump[data-now=true]')?.click()
      return enemy
    })
    if(current==='done')break
    if(current && ['owl','roll','hare','entrance'].includes(current) && !seen.has(current)){
      seen.add(current)
      await page.clock.fastForward(90)
      await page.screenshot({path:test.info().outputPath(current+'.png')})
    }
    await page.clock.fastForward(250)
  }
  expect([...seen].sort()).toEqual(['entrance','hare','owl','roll'])
  await expect(page.getByText('All 7 levels complete!')).toBeVisible()
  await expect(page.getByRole('button',{name:/Next level/})).toHaveCount(0)
  await page.clock.runFor(450)
  await page.screenshot({path:test.info().outputPath('victory.png')})
})
