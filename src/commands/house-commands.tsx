import { LARGE_HOUSE_VALUES, MEDIUM_HOUSE_VALUES, Nation, Point, PointInformationWithoutPossibleRoadConnections, SMALL_HOUSE_VALUES } from '../api/types'
import { canBeUpgraded, removeHouseOrFlagOrRoadAtPoint } from '../api/utils'
import { api } from '../api/ws-api'
import { HouseIcon, UiIcon } from '../components/icons/icon'
import { GenericCommand } from '../utils/typing-commands'
import { commandsRequireSelectedPoint } from './common'
import { AddCircle24Regular } from '@fluentui/react-icons'
import { GameContext } from './types'


/// Functions
function makeHouseCommandsForGameContext<TValue extends string>(nation: Nation): Map<string, GenericCommand<GameContext, TValue>> {
    const commands = new Map<string, GenericCommand<PointInformationWithoutPossibleRoadConnections, TValue>>()

    SMALL_HOUSE_VALUES.forEach(building => commands.set(building, {
        action: (point: Point) => api.placeHouse(building, point),
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.canBuild.includes('SMALL'),
        icon: <HouseIcon houseType={building} nation={nation} scale={0.5} />
    }))

    MEDIUM_HOUSE_VALUES.forEach(building => commands.set(building, {
        action: (point: Point) => api.placeHouse(building, point),
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.canBuild.includes('MEDIUM'),
        icon: <HouseIcon houseType={building} nation={nation} scale={0.5} />
    }))

    LARGE_HOUSE_VALUES.forEach(building => building !== 'Headquarter' && commands.set(building, {
        action: (point: Point) => api.placeHouse(building, point),
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.canBuild.includes('LARGE'),
        icon: <HouseIcon houseType={building} nation={nation} scale={0.5} />
    }))

    commands.set('Upgrade', {
        action: (point: Point) => {
            const houseInformation = api.getHouseAtPointLocal(point)
            if (houseInformation && canBeUpgraded(houseInformation)) {
                api.upgrade(houseInformation.id)
            }
        },
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => {
            console.log("In upgrade filter", pointInformation)
            if (pointInformation.is !== 'BUILDING' || pointInformation.buildingId === undefined) return false
            const houseInformation = api.houses.get(pointInformation.buildingId)
            return houseInformation !== undefined
                && ['Barracks', 'GuardHouse', 'WatchTower'].includes(houseInformation.type)
                && ['OCCUPIED', 'UNOCCUPIED'].includes(houseInformation.state)
        },
        icon: <AddCircle24Regular />
    })

    commands.set('Evacuate building', {
        action: (point: Point) => {
            const house = api.houseAt(point)
            if (house !== undefined) {
                api.evacuateHouse(house.id)
            }
        },
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.is === 'BUILDING',
        icon: <UiIcon type='SEND_OUT_ARROWS' scale={0.5} />
    })

    commands.set('Cancel evacuation', {
        action: (point: Point) => {
            const house = api.houseAt(point)

            if (house !== undefined) {
                api.cancelEvacuationForHouse(house.id)
            }
        },
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.is === 'BUILDING'
    })

    commands.set('Remove building', {
        action: (point: Point) => removeHouseOrFlagOrRoadAtPoint(point),
        filter: (pointInformation: PointInformationWithoutPossibleRoadConnections) => pointInformation.is === 'BUILDING' &&
            api.houses.get(pointInformation?.buildingId!)?.type !== 'Headquarter',
        icon: <UiIcon type='DESTROY_BUILDING' scale={0.5} />
    })

    return commandsRequireSelectedPoint(commands)
}

/// Exports
export {
    makeHouseCommandsForGameContext
}