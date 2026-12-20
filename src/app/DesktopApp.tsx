import '../styles.css'
import '../game/game-polish.css'
import '../game/keyboard-play.css'
import '../game/camera-play.css'
import '../design/typography.css'
export { App as default } from './App'
import '../game/player-experience.css'

if (import.meta.env.DEV) void import('../game/workshop.css')
