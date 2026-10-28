import { GameInformation, PlayerInformation, PointInformationWithoutPossibleRoadConnections } from '../api/types'
import { EnumCommand, FixedCommand, GenericCommand, NumberCommand, StringCommand } from '../utils/typing-commands'
import { GameContext } from './types'

function commandsRequirePlayer<TValue extends string>(
    commands: Map<string, GenericCommand<PlayerInformation, TValue>>
): Map<string, GenericCommand<GameContext, TValue>> {
    return new Map(
        [...commands].map(
            ([name, command]): [string, GenericCommand<GameContext, TValue>] => [
                name,
                commandRequiresPlayer(command)
            ]
        )
    )
}

function commandsRequireGameInformation<TValue extends string>(
    commands: Map<string, GenericCommand<GameInformation, TValue>>
): Map<string, GenericCommand<GameContext, TValue>> {
    return new Map(
        [...commands].map(
            ([name, command]): [string, GenericCommand<GameContext, TValue>] => [
                name,
                commandRequiresGameInformation(command)
            ]
        )
    )
}

function commandsRequireSelectedPoint<TValue extends string>(
    commands: Map<string, GenericCommand<PointInformationWithoutPossibleRoadConnections, TValue>>
): Map<string, GenericCommand<GameContext, TValue>> {
    return new Map(
        [...commands].map(
            ([name, command]): [string, GenericCommand<GameContext, TValue>] => [
                name,
                commandRequiresSelectedPoint(command)
            ]
        )
    )
}

function commandRequiresSelectedPoint<TValue extends string>(
    command:
        | FixedCommand<PointInformationWithoutPossibleRoadConnections>
        | NumberCommand<PointInformationWithoutPossibleRoadConnections>
        | EnumCommand<PointInformationWithoutPossibleRoadConnections, TValue>
        | StringCommand<PointInformationWithoutPossibleRoadConnections>
): GenericCommand<GameContext, TValue> {

    // Define filter
    const filter = (context: GameContext) => {
        if (context.selectedPoint === undefined) {
            return false
        }

        return command.filter?.(context.selectedPoint) ?? true
    }

    // Map the command, depending command type
    switch (command.type) {
        case 'NUMBER':
            const numberCommand: NumberCommand<GameContext> = {
                ...command,
                filter,
                action: (context: GameContext, value: number) => {
                    if (context.selectedPoint !== undefined) {
                        command.action(context.selectedPoint, value)
                    } else {
                        console.error(`Commands: attempt to call command without selected point defined`)
                    }
                }
            }

            return numberCommand

        case 'ENUM':
            const enumCommand: EnumCommand<GameContext, TValue> = {
                ...command,
                filter,
                action: (context: GameContext, value: TValue) => {
                    if (context.selectedPoint !== undefined) {
                        command.action(context.selectedPoint, value)
                    } else {
                        console.error(`Commands: attempt to call command without selected point defined`)
                    }
                }
            }

            return enumCommand
        case 'STRING':
            const stringCommand: StringCommand<GameContext> = {
                ...command,
                filter,
                action: (
                    context: GameContext,
                    value: string
                ) => {
                    if (context.selectedPoint !== undefined) {
                        command.action(context.selectedPoint, value)
                    } else {
                        console.error(`Commands: attempt to call command without selected point defined`)
                    }
                }
            }

            return stringCommand

        case 'FIXED':
        case undefined:
            const fixedCommand: FixedCommand<GameContext> = {
                ...command,
                filter,
                action: (context: GameContext) => {
                    if (context.selectedPoint !== undefined) {
                        command.action(context.selectedPoint)
                    } else {
                        console.error(`Commands: attempt to call command without selected point defined`)
                    }
                }
            }

            return fixedCommand
    }
}


function commandRequiresGameInformation<TValue extends string>(
    command:
        | FixedCommand<GameInformation>
        | NumberCommand<GameInformation>
        | EnumCommand<GameInformation, TValue>
        | StringCommand<GameInformation>
): GenericCommand<GameContext, TValue> {

    // Define filter
    const filter = (context: GameContext) => {
        if (context.game === undefined) {
            return false
        }

        return command.filter?.(context.game) ?? true
    }

    // Map the command, depending command type
    switch (command.type) {
        case 'NUMBER':
            const numberCommand: NumberCommand<GameContext> = {
                ...command,
                filter,
                action: (context: GameContext, value: number) => {
                    if (context.game !== undefined) {
                        command.action(context.game, value)
                    } else {
                        console.error(`Commands: attempt to call command without game information defined`)
                    }
                }
            }

            return numberCommand

        case 'ENUM':
            const enumCommand: EnumCommand<GameContext, TValue> = {
                ...command,
                filter,
                action: (context: GameContext, value: TValue) => {
                    if (context.game !== undefined) {
                        command.action(context.game, value)
                    } else {
                        console.error(`Commands: attempt to call command without game information defined`)
                    }
                }
            }

            return enumCommand
        case 'STRING':
            const stringCommand: StringCommand<GameContext> = {
                ...command,
                filter,
                action: (
                    context: GameContext,
                    value: string
                ) => {
                    if (context.game !== undefined) {
                        command.action(context.game, value)
                    } else {
                        console.error(`Commands: attempt to call command without game information defined`)
                    }
                }
            }

            return stringCommand

        case 'FIXED':
        case undefined:
            const fixedCommand: FixedCommand<GameContext> = {
                ...command,
                filter,
                action: (context: GameContext) => {
                    if (context.game !== undefined) {
                        command.action(context.game)
                    } else {
                        console.error(`Commands: attempt to call command without game information defined`)
                    }
                }
            }

            return fixedCommand
    }
}

function commandRequiresPlayer<TValue extends string>(
    command:
        | FixedCommand<PlayerInformation>
        | NumberCommand<PlayerInformation>
        | EnumCommand<PlayerInformation, TValue>
        | StringCommand<PlayerInformation>
): GenericCommand<GameContext, TValue> {

    // Define filter
    const filter = (context: GameContext) => {
        if (context.player === undefined) {
            return false
        }

        return command.filter?.(context.player) ?? true
    }

    // Map the command, depending command type
    switch (command.type) {
        case 'NUMBER':
            const numberCommand: NumberCommand<GameContext> = {
                ...command,
                filter,
                action: (context: GameContext, value: number) => {
                    if (context.player !== undefined) {
                        command.action(context.player, value)
                    } else {
                        console.error(`Commands: attempt to call command without player defined`)
                    }
                }
            }

            return numberCommand

        case 'ENUM':
            const enumCommand: EnumCommand<GameContext, TValue> = {
                ...command,
                filter,
                action: (context: GameContext, value: TValue) => {
                    if (context.player !== undefined) {
                        command.action(context.player, value)
                    } else {
                        console.error(`Commands: attempt to call command without player defined`)
                    }
                }
            }

            return enumCommand
        case 'STRING':
            const stringCommand: StringCommand<GameContext> = {
                ...command,
                filter,
                action: (
                    context: GameContext,
                    value: string
                ) => {
                    if (context.player !== undefined) {
                        command.action(context.player, value)
                    } else {
                        console.error(`Commands: attempt to call command without player defined`)
                    }
                }
            }

            return stringCommand

        case 'FIXED':
        case undefined:
            const fixedCommand: FixedCommand<GameContext> = {
                ...command,
                filter,
                action: (context: GameContext) => {
                    if (context.player !== undefined) {
                        command.action(context.player)
                    } else {
                        console.error(`Commands: attempt to call command without player defined`)
                    }
                }
            }

            return fixedCommand
    }
}


function removeFilterFromCommand<CommandContext, TValue extends string>(
    command:
        | FixedCommand<CommandContext>
        | NumberCommand<CommandContext>
        | EnumCommand<CommandContext, TValue>
        | StringCommand<CommandContext>): GenericCommand<CommandContext, TValue> {

    const commandWithoutFilter: GenericCommand<CommandContext, TValue> = {
        ...command,
        filter: undefined
    }

    return commandWithoutFilter
}


/// Exports
export {
    commandRequiresSelectedPoint,
    commandRequiresPlayer,
    removeFilterFromCommand,
    commandsRequireSelectedPoint,
    commandsRequireGameInformation,
    commandsRequirePlayer
}
