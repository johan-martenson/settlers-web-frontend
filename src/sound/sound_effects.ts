import { DEFAULT_VOLUME } from "../screens/play/play"
import { Action, HouseId, Point } from "../api/types"
import { api } from "../api/ws-api"
import { Sound } from "./utils"
import { screenPointToGamePointNoHeightAdjustment } from "../utils/utils"
import { startPlayingAmbientSounds, stopPlayingAmbientSounds } from "./ambient-sounds"
import { ImmediateState } from "../screens/play/types"
import { MutableRefObject } from "react"

// Types
export type SoundEffect =
    | 'NEW-MESSAGE'
    | 'WOODCUTTER_CUTTING'
    | 'STANDING_HAMMERING_HOUSE'
    | 'FORESTER_PLANTING'
    | 'STONEMASON_HACKING'
    | 'FIRE'
    | 'GEOLOGIST_FINDING'
    | 'GEOLOGIST_DIGGING'
    | 'FALLING_TREE'
    | 'TREE_RUSTLE_1'
    | 'TREE_RUSTLE_2'
    | 'TREE_RUSTLE_3'
    | 'BIRD_CHIRPING_1'
    | 'BIRD_CHIRPING_2'
    | 'BIRD_CHIRPING_3'
    | 'BIRD_CHIRPING_4'
    | 'BIRD_CHIRPING_5'

type SoundEffectsState = 'NOT_SUBSCRIBED' | 'RUNNING' | 'STOPPED'

type Visibility = {
    left: number
    right: number
    top: number
    bottom: number
}

type OngoingEffect = {
    id: string
    point: Point
    action: Action
    index: number
    playing?: Sound
}

type SoundEffectInformation = {
    start: number
    animationLength: number
    audio: SoundEffect
    type: 'ONCE' | 'PERIODIC' | 'LOOPING'
}

// Configuration
export const SoundEffectsLogConfig = {
    lifecycle: false,
    loading: false,
    actions: false,
    events: false,
    playback: false,
    volume: false
}

// Constants
const SOUND_INSTANCES = new Map<SoundEffect, Sound>()

SOUND_INSTANCES.set("NEW-MESSAGE", new Sound("assets/audio/new-message.wave"))
SOUND_INSTANCES.set("WOODCUTTER_CUTTING", new Sound("assets/audio/woodcutter-cutting.wave"))
SOUND_INSTANCES.set("FORESTER_PLANTING", new Sound("assets/audio/forester-0.wave"))
SOUND_INSTANCES.set('STONEMASON_HACKING', new Sound("assets/audio/stonemason-hacking.wave"))
SOUND_INSTANCES.set('FIRE', new Sound("assets/audio/fire.wave"))
SOUND_INSTANCES.set('GEOLOGIST_FINDING', new Sound("assets/audio/geologist-finding.wave"))
SOUND_INSTANCES.set('GEOLOGIST_DIGGING', new Sound("assets/audio/geologist-digging-1.wave"))
SOUND_INSTANCES.set('FALLING_TREE', new Sound('assets/audio/falling-tree.wave'))
SOUND_INSTANCES.set('STANDING_HAMMERING_HOUSE', new Sound('assets/audio/builder-standing-hammering.wave'))
SOUND_INSTANCES.set('TREE_RUSTLE_1', new Sound('assets/audio/tree-rustling-1.wave'))
SOUND_INSTANCES.set('TREE_RUSTLE_2', new Sound('assets/audio/tree-rustling-2.wave'))
SOUND_INSTANCES.set('TREE_RUSTLE_3', new Sound('assets/audio/tree-rustling-3.wave'))
SOUND_INSTANCES.set('BIRD_CHIRPING_1', new Sound('assets/audio/bird-chirping-1.wave'))
SOUND_INSTANCES.set('BIRD_CHIRPING_2', new Sound('assets/audio/bird-chirping-2.wave'))
SOUND_INSTANCES.set('BIRD_CHIRPING_3', new Sound('assets/audio/bird-chirping-3.wave'))
SOUND_INSTANCES.set('BIRD_CHIRPING_4', new Sound('assets/audio/bird-chirping-4.wave'))
SOUND_INSTANCES.set('BIRD_CHIRPING_5', new Sound('assets/audio/bird-chirping-5.wave'))

const SOUND_EFFECTS = new Map<Action, SoundEffectInformation>()

SOUND_EFFECTS.set("HAMMERING_HOUSE_HIGH_AND_LOW", { start: 0, animationLength: 8, audio: "STANDING_HAMMERING_HOUSE", type: 'PERIODIC' })
SOUND_EFFECTS.set("CUTTING", { start: 4, animationLength: 8, audio: "WOODCUTTER_CUTTING", type: 'PERIODIC' })
SOUND_EFFECTS.set('PLANTING_TREE', { start: 36, animationLength: 36, audio: "FORESTER_PLANTING", type: 'ONCE' })
SOUND_EFFECTS.set('HACKING_STONE', { start: 4, animationLength: 8, audio: 'STONEMASON_HACKING', type: 'PERIODIC' })
SOUND_EFFECTS.set('HOUSE_BURNING', { start: 0, animationLength: 2, audio: 'FIRE', type: 'LOOPING' })
SOUND_EFFECTS.set('INVESTIGATING', { start: 10, animationLength: 16, audio: 'GEOLOGIST_DIGGING', type: 'PERIODIC' })
SOUND_EFFECTS.set('FALLING_TREE', { start: 0, animationLength: 4, audio: 'FALLING_TREE', type: 'ONCE' })

const sfx = {
    volume: 0,

    play,
    startEffects,
    stopEffects,
    setSoundEffectsVolume,
    startAmbientSounds
}

// State
let soundEffectsState: SoundEffectsState = 'NOT_SUBSCRIBED'
let visibility: Visibility = { left: 0, right: 0, top: 0, bottom: 0 }
let soundEffectsTimer: ReturnType<typeof setInterval> | undefined
let view: MutableRefObject<ImmediateState> | undefined

const ongoingEffects = new Map<string, OngoingEffect>()

// Init
SOUND_INSTANCES.forEach(sound => {
    if (SoundEffectsLogConfig.loading) {
        console.log('Sound effects (loading): loading sound')
    }

    sound.load()
})

// Functions
function play(soundName: SoundEffect, loop = false): Sound | undefined {
    const sound = SOUND_INSTANCES.get(soundName)

    if (sound) {
        if (SoundEffectsLogConfig.playback) {
            console.log(`Sound effects (playback): play "${soundName}", loop=${loop}`)
        }

        sound.play(sfx.volume, 0, loop)
    }

    return sound
}

function stopEffects(): void {
    if (SoundEffectsLogConfig.lifecycle) {
        console.log('Sound effects (lifecycle): stopping all effects')
    }

    soundEffectsState = 'STOPPED'
    clearInterval(soundEffectsTimer)

    api.removeActionsListener(actionsListener)
    api.removeBurningHousesListener(burningHouseListener)
    api.removeMessagesListener(messagesListener)
}

const actionsListener = {
    actionStarted: (id: string, point: Point, action: Action) => {
        if (SoundEffectsLogConfig.actions) {
            console.log(`Sound effects (actions): started (${action})`, id)
        }

        ongoingEffects.set(id, { id, point, action, index: 0 })
    },

    // eslint-disable-next-line
    actionEnded: (id: string) => {
        if (SoundEffectsLogConfig.actions) {
            console.log('Sound effects (actions): ended', id)
        }

        const ongoingEffect = ongoingEffects.get(id)
        const soundEffect = ongoingEffect && SOUND_EFFECTS.get(ongoingEffect.action)

        if (ongoingEffect?.playing && soundEffect?.type === 'LOOPING') {
            ongoingEffect.playing.stop()
        }

        ongoingEffects.delete(id)
    }
}

const burningHouseListener = {
    houseStartedToBurn: (id: HouseId, point: Point) => {
        if (SoundEffectsLogConfig.events) {
            console.log('Sound effects (events): house started burning', id)
        }

        ongoingEffects.set(id, { id, point, action: 'HOUSE_BURNING', index: 0 })
    },

    // eslint-disable-next-line
    houseStoppedBurning: (id: HouseId) => {
        if (SoundEffectsLogConfig.events) {
            console.log('Sound effects (events): house stopped burning', id)
        }

        ongoingEffects.get(id)?.playing?.stop()
        ongoingEffects.delete(id)
    },
}

const messagesListener = () => {
    if (SoundEffectsLogConfig.events) {
        console.log('Sound effects (events): new message')
    }

    play('NEW-MESSAGE')
}

function startAmbientSounds(viewToSet: MutableRefObject<ImmediateState>): void {
    if (SoundEffectsLogConfig.lifecycle) {
        console.log('Sound effects (lifecycle): starting ambient sounds')
    }

    view = viewToSet

    startPlayingAmbientSounds(view, (soundType: SoundEffect) => {
        if (SoundEffectsLogConfig.playback) {
            console.log(`Sound effects (playback): play ambient sound "${soundType}"`)
        }

        play(soundType)
    })
}

function stopAmbientSounds(): void {
    if (SoundEffectsLogConfig.lifecycle) {
        console.log('Sound effects (lifecycle): stopping ambient sounds')
    }

    stopPlayingAmbientSounds()
}

function startEffects(viewToSet: MutableRefObject<ImmediateState>): void {
    if (soundEffectsState === 'RUNNING') {
        if (SoundEffectsLogConfig.lifecycle) {
            console.log('Sound effects (lifecycle): already running')
        }

        return
    }

    if (SoundEffectsLogConfig.lifecycle) {
        console.log('Sound effects (lifecycle): starting')
    }

    view = viewToSet
    sfx.volume = DEFAULT_VOLUME

    SOUND_INSTANCES.forEach(sound => sound.load())

    api.addActionsListener(actionsListener)
    api.addBurningHousesListener(burningHouseListener)
    api.addMessagesListener(messagesListener)

    soundEffectsState = 'RUNNING'

    soundEffectsTimer = setInterval(() => {
        if (view === undefined) {
            console.error('Sound effects: view is undefined')
            return
        }

        const upperLeftGamePoint = screenPointToGamePointNoHeightAdjustment({ x: 0, y: 0 }, view.current)
        const lowerRightGamePoint = screenPointToGamePointNoHeightAdjustment(
            { x: view.current.screenSize.width, y: view.current.screenSize.height },
            view.current
        )

        visibility = {
            left: upperLeftGamePoint.x,
            right: lowerRightGamePoint.x,
            top: upperLeftGamePoint.y,
            bottom: lowerRightGamePoint.y
        }

        const endedEffects: string[] = []

        ongoingEffects.forEach((ongoingEffect, id) => {
            const soundEffect = SOUND_EFFECTS.get(ongoingEffect.action)

            if (
                soundEffect &&
                ongoingEffect.index === soundEffect.start &&
                ongoingEffect.point.x > visibility.left &&
                ongoingEffect.point.x < visibility.right &&
                ongoingEffect.point.y < visibility.top &&
                ongoingEffect.point.y > visibility.bottom
            ) {
                if (SoundEffectsLogConfig.playback) {
                    console.log(`Sound effects (playback): triggering "${soundEffect.audio}"`, id)
                }

                ongoingEffect.playing = play(soundEffect.audio, soundEffect.type === 'LOOPING')
            }

            ongoingEffect.index += 1

            if (soundEffect && ongoingEffect.index === soundEffect.animationLength) {
                if (soundEffect.type === 'ONCE') {
                    if (SoundEffectsLogConfig.playback) {
                        console.log('Sound effects (playback): effect finished', id)
                    }

                    endedEffects.push(id)
                } else {
                    ongoingEffect.index = 0
                }
            }
        })

        endedEffects.forEach(id => ongoingEffects.delete(id))
    }, 300)
}

function setSoundEffectsVolume(newVolume: number): void {
    if (SoundEffectsLogConfig.volume) {
        console.log(`Sound effects (volume): set to ${newVolume}`)
    }

    sfx.volume = newVolume
    SOUND_INSTANCES.forEach(soundInstance => soundInstance.setVolume(newVolume))
}

export {
    sfx
}
