import { Nation, PlayerColor, PlayerId, Point, PointInformationWithoutPossibleRoadConnections } from '../api/types'
import { removeHouseOrFlagOrRoadAtPoint } from '../api/utils'
import { api } from '../api/ws-api'
import { FlagIcon } from '../components/icons/icon'
import { GenericCommand } from '../utils/typing-commands'
import { commandsRequireSelectedPoint } from './common'
import { GameContext } from './types'


/// Functions
function makeFlagCommandsForGameContext<TValue extends string>(selfPlayerId: PlayerId, nation: Nation, color: PlayerColor): Map<string, GenericCommand<GameContext, TValue>> {
    const commands = new Map()

    commands.set('Flag', {
        action: (point: Point) => api.placeFlag(point),
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.canBuild.includes('FLAG'),
        icon: <FlagIcon nation={nation} type='NORMAL' animate scale={0.7} color={color} />
    })

    commands.set('Geologist', {
        action: (point: Point) => api.callGeologist(point),
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.is === 'FLAG'
    })

    commands.set('Scout', {
        action: (point: Point) => api.callScout(point),
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.is === 'FLAG'
    })

    commands.set('Remove flag', {
        action: (point: Point) => removeHouseOrFlagOrRoadAtPoint(point),
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.is === 'FLAG' && api.flags.get(pointInformation.flagId!)?.playerId === selfPlayerId,
    })

    return commandsRequireSelectedPoint(commands)
}

/// Exports
export {
    makeFlagCommandsForGameContext
}
