/// Types
import { GameInformation, PlayerInformation, PointInformationWithoutPossibleRoadConnections } from '../api/types'

export type GameContext = {
    selectedPoint?: PointInformationWithoutPossibleRoadConnections
    player?: PlayerInformation
    game?: GameInformation
}

/// Exports
