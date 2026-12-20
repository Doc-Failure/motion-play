import {expect,it} from 'vitest'
import {catalogGames} from '../src/app/catalog'
import {manualInstructions} from '../src/camera/manualInstructions'

it.each(catalogGames.filter(game=>game.available))('explains camera-free controls for $title',game=>{
  for (const players of game.players) {
    expect(manualInstructions(game.slug,players)).toBeTruthy()
    expect(manualInstructions(game.slug,players)).not.toMatch(/camera|in view/i)
  }
})
it('distinguishes shared controls and solo shortcuts',()=>{
  expect(manualInstructions('net-rally',1)).toMatch(/robot/)
  expect(manualInstructions('net-rally',3)).toMatch(/together/)
  expect(manualInstructions('moon-gate-run',1)).toMatch(/↑/)
  expect(manualInstructions('moon-gate-run',4)).toMatch(/each lane/)
})
