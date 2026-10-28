import { api } from "../api/ws-api"
import { GenericCommand } from "../utils/typing-commands"
import { GameContext } from "./types"


/// Functions
function makeCheatCommandsForGameContext<TValue extends string>(): Map<string, GenericCommand<GameContext, TValue>> {
    const commands = new Map()

    commands.set('GiveMeSomeMore', {
        action: () => api.cheat('GIVE_ME_SOME_MORE'),
        hidden: true
    })
    commands.set('ShowMeTheWorld', {
        action: () => api.cheat('SHOW_ME_THE_WORLD'),
        hidden: true
    })

    return commands
}

/// Exports
export {
    makeCheatCommandsForGameContext
}