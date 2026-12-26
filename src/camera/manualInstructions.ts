/** The camera-free introduction teaches the controls available on that board. */
const controls: Record<string,string> = {
  'ninja-training':'Click leaping ninjas until their gold rings empty. Stop them before they escape!',
  'window-wipe':'Hold and drag to wipe the glass. Scrub the ink spots several times.',
  'punch-arena':'Focus your lane. Press Space to jab and ↓ to duck when the boxer winds up.',
  'keep-ups':'Move the pointer under the ball. Bounce it through gold hoops and watch the wind!',
  'ghost-catcher':'Rub the pointer back and forth over ghosts. Sweep across bats before they escape!',
  'ufo-juggler':'Move the pointer over saucers to spin them up. Let hot engines cool before the next push.',
  'six-hoops':'Move the pointer into falling balls to knock them sideways into baskets.',
  goalkeeper:'Watch the kick. Move the pointer across the ball to block it before it passes the line.',
  'net-rally':'Move the pointer up through the ball to send it over the net. Play on the left against the robot.',
  'kangaroo-race':'Focus your lane. Press ↓ to crouch, then ↑ to jump over each obstacle.',
  'marble-bowling':'Drag up toward the pins. Or focus your lane, aim with ← → and press Space to roll.',
  'shadow-snap':'Use the left and right arm buttons to match the cutout before the photo.',
  'moon-gate-run':'Press ↑ to jump and X to throw a star. Beat Thunder Oni to unlock the next trail!',
  'sunset-rally':'Use ← → to change lanes or tap a lane button. Dodge traffic and grab stars. Three in a row earn a bonus!',
  'puddle-crossing':'Use the arrows or lane buttons to dodge traffic and hop to the pond. The grass is a checkpoint.',
  ...(import.meta.env.DEV ? {
    'bubble-battle':'Click bubbles to pop them. Leave the bombs alone!',
    'whack-a-mole':'Click each mole as it pops up. Be quick before it hides!',
    'meteor-smash':'Click incoming meteors before they reach your base.',
    'fruit-slash':'Drag across fruit to slice it. Avoid the bombs!',
    'pinata-party':'Click the piñata repeatedly to release the candy.',
    'monster-defense':'Click monsters before they reach the gate.',
    'balloon-panic':'Check the color cue, then click only matching balloons.',
    'fruit-catcher':'Move the pointer to steer your basket under fresh fruit. Avoid rotten fruit.',
    'gold-rush':'Click falling coins and leave the hazards alone.',
    'fish-frenzy':'Move the net over fish with the pointer or arrow keys.',
    'supermarket-rush':'Check the list. Click matching groceries on the belt.',
    'star-collector':'Click stars before they fade away.',
    'treasure-grab':'Click the treasure. Watch out for cursed objects!',
    dodgeball:'Focus your lane and use ← → to dodge incoming balls.',
    'laser-escape':'Focus your lane. Use ← → to slip between sweeping lasers.',
    'dance-challenge':'Watch the cue. Press the matching arrow key when you see Go!',
    freeze:'Focus your lane. Hold Space to move and release it to freeze.',
    'jump-rush':'Focus your lane and use ↓ then ↑ to jump over hurdles.',
    'paint-splash':'Paint the empty squares. Use the arrow keys to move across the canvas.',
    'car-wash':'Hold and drag across the muddy patches until the car shines.',
    'pizza-maker':'Check the order, then click the matching ingredients.',
    'graffiti-race':'Hold and drag to reveal the hidden mural.',
    'tower-builder':'Line up the block with the pointer. Hold to grip it and release to drop.',
    'air-pong':'Move the paddle with ↑ and ↓ to return the ball.',
    'basketball-blitz':'Drag up to shoot or focus your lane and press ↑.',
    'simon-says':'Watch the colors light up. Click the pads in the same order.',
    'plate-spinner':'Click a wobbling plate to spin it before it falls.',
    'magic-duel':'Drag in the direction of the pattern to cast a spell.',
    'rocket-rumble':'Click matching rockets and then the switch to launch the fireworks.',
    'silk-squad':'Click bugs to catch them in a web before they escape.',
    'floor-is-lava':'Click the grass to move your marker to safety before the lava rises.',
    jenga:'Click a lower block to pull it, then choose a space at the top. Keep the tower balanced!',
  } : {})
}

export function manualInstructions(game:string, players:number) {
  if (players>1 && game==='sunset-rally') return 'Tap your lane buttons or steer with '+['← →','A D','J L','4 6'].slice(0,players).join(' / ')+'. Collect stars and dodge cars!'
  if (players>1 && game==='moon-gate-run') return 'Use Jump and Swat below each lane. Clear the gaps and defeat Thunder Oni!'
  if (players>1 && game==='net-rally') return 'Move the pointer up through the ball to hit it over the net. '+(players===3?'Keep the rally going together!':'Defend your side!')
  return controls[game]
}
