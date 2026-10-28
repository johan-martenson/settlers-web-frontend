import { GameId, GameInformation } from '../api/types'
import { api } from '../api/ws-api'
import { UiIcon } from '../components/icons/icon'
import { GenericCommand } from '../utils/typing-commands'
import { commandsRequireGameInformation } from './common'
import { GameContext } from './types'
import { PauseFilled } from '@fluentui/react-icons'

/// Functions
function makeGameStateCommandsForGameContext<TValue extends string>(gameId: GameId): Map<string, GenericCommand<GameContext, TValue>> {
    const commands = new Map()

    commands.set('Pause game', {
        action: () => api.pauseGame(gameId),
        icon: <PauseFilled />,
        filter: (game: GameInformation) => game.status === 'PAUSED'
    })

    commands.set('Resume game', {
        action: () => api.resumeGame(gameId),
        icon: <UiIcon type='RIGHT_ARROW' scale={0.5} />,
        filter: (game: GameInformation) => game.status === 'STARTED'
    })

    return commandsRequireGameInformation(commands)
}

/// Exports
export {
    makeGameStateCommandsForGameContext
}