import { MutableRefObject } from 'react'
import { api } from '../api/ws-api'
import { ImmediateState } from '../screens/play/types'
import { screenPointToGamePointNoHeightAdjustment } from '../utils/utils'
import { SoundEffect } from './sound_effects'

/// State
let immediateStateRef: MutableRefObject<ImmediateState> | undefined
let ambientSoundsTimer: ReturnType<typeof setInterval> | undefined
let nextTreeRustle = 0
let playSoundCallback: ((soundType: SoundEffect) => void) | undefined

/// Constants
const TREE_RUSTLE_SOUNDS: SoundEffect[] = [
    'TREE_RUSTLE_1',
    'TREE_RUSTLE_2',
    'TREE_RUSTLE_3',
] as const

const BIRD_CHIRPING_SOUNDS: SoundEffect[] = [
    'BIRD_CHIRPING_1',
    'BIRD_CHIRPING_2',
    'BIRD_CHIRPING_3',
    'BIRD_CHIRPING_4',
    'BIRD_CHIRPING_5',
] as const

// Configuration
const AMBIENT_UPDATE_INTERVAL = 1000

const MIN_RUSTLES_PER_SECOND = 0.02
const MAX_RUSTLES_PER_SECOND = 1.5

// Number of visible trees at which we reach the maximum rustle rate.
const TREES_FOR_MAX_RUSTLE_RATE = 100

// Functions
function playBirdChirping(): void {
    const sound =
        BIRD_CHIRPING_SOUNDS[
            Math.floor(Math.random() * BIRD_CHIRPING_SOUNDS.length)
        ]

    if (playSoundCallback) {
        playSoundCallback(sound)
    }
}

function startPlayingAmbientSounds(
    stateRef: MutableRefObject<ImmediateState>,
    onPlay: (soundType: SoundEffect) => void
): void {
    immediateStateRef = stateRef
    playSoundCallback = onPlay

    // Prevent multiple timers from being created.
    if (ambientSoundsTimer !== undefined) {
        clearInterval(ambientSoundsTimer)
    }

    nextTreeRustle = performance.now()

    ambientSoundsTimer = setInterval(() => {
        playAmbientSounds()
    }, AMBIENT_UPDATE_INTERVAL)
}

function stopPlayingAmbientSounds(): void {
    if (ambientSoundsTimer !== undefined) {
        clearInterval(ambientSoundsTimer)
        ambientSoundsTimer = undefined
    }

    immediateStateRef = undefined
    playSoundCallback = undefined
    nextTreeRustle = 0
}

function playAmbientSounds(): void {
    if (immediateStateRef === undefined) {
        return
    }

    const view = immediateStateRef.current

    // Calculate the visible area in game coordinates.
    const upLeft = screenPointToGamePointNoHeightAdjustment(
        { x: 0, y: 0 },
        view
    )

    const downRight = screenPointToGamePointNoHeightAdjustment(
        {
            x: view.screenSize.width,
            y: view.screenSize.height,
        },
        view
    )

    const visibleWidth = Math.abs(downRight.x - upLeft.x)
    const visibleHeight = Math.abs(downRight.y - upLeft.y)

    const visibleArea = visibleWidth * visibleHeight

    if (visibleArea <= 0) {
        return
    }

    // Count trees currently visible on screen.
    const amountTreesOnScreen = [...api.trees.values()]
        .filter(
            tree =>
                tree.x >= upLeft.x &&
                tree.x <= downRight.x &&
                tree.y >= downRight.y &&
                tree.y <= upLeft.y
        )
        .length

    // If there are no trees, delay the next rustle so that returning to
    // a forest does not immediately trigger a sound.
    if (amountTreesOnScreen === 0) {
        nextTreeRustle = performance.now() + 2000
        return
    }

    // More visible trees means more frequent rustling.
    const treeFactor = Math.min(
        1,
        amountTreesOnScreen / TREES_FOR_MAX_RUSTLE_RATE
    )

    // Non-linear response keeps sparse forests quiet while allowing dense
    // forests to become considerably more active.
    const rustlesPerSecond =
        MIN_RUSTLES_PER_SECOND +
        (MAX_RUSTLES_PER_SECOND - MIN_RUSTLES_PER_SECOND) *
            Math.pow(treeFactor, 0.7)

    const now = performance.now()

    if (now >= nextTreeRustle) {
        playBirdChirping()

        // Randomize the interval around the desired average.
        const averageInterval = 1000 / rustlesPerSecond

        nextTreeRustle =
            now + averageInterval * (0.5 + Math.random())
    }
}

export {
    startPlayingAmbientSounds,
    stopPlayingAmbientSounds,
}