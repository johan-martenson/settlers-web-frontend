import { Nation, Point } from "../api/types"
import { UiIcon } from "../components/icons/icon"
import { GenericCommand } from "../utils/typing-commands"
import { GameContext } from "./types"
import { commandsRequireSelectedPoint } from "./common"
import { OpenSingletonWindowFunction, OpenWindowFunction } from "../screens/play/use-windows"
import { GameWindow } from "../screens/play/types"

function makeWindowCommandsForGameContext<TValue extends string>(
    nation: Nation,
    openWindow: OpenWindowFunction<GameWindow>,
    openSingletonWindow: OpenSingletonWindowFunction<GameWindow>
): Map<string, GenericCommand<GameContext, TValue>> {
    const commands = new Map()

    commands.set('Follow', {
        action: (point: Point) => openWindow({ type: 'FOLLOW', point }),
        icon: <UiIcon type='FILM_CAMERA' scale={0.5} />
    })

    commands.set('Monitor', {
        action: (point: Point) => openWindow({ type: 'FOLLOW', point }),
        icon: <UiIcon type='FILM_CAMERA' scale={0.5} />
    })

    commands.set('Statistics', { action: () => openSingletonWindow({ type: 'STATISTICS' }) })

    commands.set('Transport priority', {
        action: () => openSingletonWindow({ type: 'TRANSPORT_PRIORITY' }),
        icon: <UiIcon type='TRANSPORT_PRIORITY' scale={0.5} />
    })

    commands.set('Quotas', { action: () => openSingletonWindow({ type: 'QUOTA' }) })

    commands.set('Tools', {
        action: () => openSingletonWindow({ type: 'TOOLS' }),
        icon: <UiIcon type='TOOLS_WITH_QUESTION_MARK' scale={0.5} />
    })

    commands.set('Map', {
        action: () => openWindow({ type: 'MAP' }),
        icon: <UiIcon type='GLOBE_WITH_MAGNIFYING_GLASS' scale={0.5} />
    })

    commands.set('Guide', { action: () => openSingletonWindow({ type: 'GUIDE' }) })

    return commandsRequireSelectedPoint(commands)
}

/// Exports
export {
    makeWindowCommandsForGameContext
}