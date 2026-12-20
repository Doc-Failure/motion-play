import {expect,openApp,test} from './fixtures'
import {visibleCatalogGames} from '../../src/app/catalog'

test('keyboard previews explain each game without changing its launch target',async({page,installMockCamera})=>{
  await installMockCamera({denied:true})
  await openApp(page,'#/catalog')
  for(const game of visibleCatalogGames){
    const link=page.getByRole('link',{name:'Play '+game.title,exact:true})
    await link.focus()
    await expect(link).toHaveAccessibleDescription(game.rules)
    await expect(page.locator('.catalog-hint')).toHaveText(game.rules)
  }
  await page.keyboard.press('Enter')
  await expect(page.locator('.picked-game')).toHaveText(visibleCatalogGames.at(-1)!.title)
})

test('one mouse can ready four players, undo a choice and play without a camera',async({page,installMockCamera})=>{
  await installMockCamera({denied:true})
  await openApp(page,'#/camera/ghost-catcher')
  await page.getByRole('button',{name:'4 players'}).click()
  const desktop=page.viewportSize()!
  await page.setViewportSize({width:390,height:844})
  const options=page.getByRole('alert')
  await expect(options.getByRole('button',{name:'Retry camera'})).toBeVisible()
  await expect(options.getByRole('link',{name:/Games/})).toBeInViewport({ratio:1})
  await expect.poll(()=>options.evaluate(el=>el.scrollHeight-el.clientHeight)).toBeLessThan(2)
  await page.setViewportSize(desktop)
  await options.getByRole('button',{name:'Play without camera'}).click()
  await expect(page.locator('.game-intro-demo p')).toContainText('pointer')
  const ready=page.getByRole('button',{name:/^Ready Player/})
  await ready.first().click()
  await expect(ready.first()).toHaveAttribute('aria-pressed','true')
  await ready.first().click()
  await expect(ready.first()).toHaveAttribute('aria-pressed','false')
  for(let i=0;i<4;i++){
    await ready.nth(i).click()
    await expect(ready.nth(i)).toHaveAttribute('aria-pressed','true')
  }
  await expect(page.getByRole('progressbar',{name:'Leading score'})).toBeVisible({timeout:9000})
  await expect(page.locator('.round-hud__scores dd')).toHaveCount(4)
  await expect(page.locator('.camera-arena')).toHaveCSS('background-image',/dusk\.svg/)
  await page.getByRole('button',{name:'Exit game'}).click()
  await expect(page.locator('.catalog-grid')).toBeVisible()
})
