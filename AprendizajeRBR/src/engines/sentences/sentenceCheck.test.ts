import { describe, expect, it } from 'vitest'
import { checkSentence } from './sentenceCheck'
import { createPieces, createSlots, type Slots } from './sentenceSlots'

const pieces = createPieces(['If it rains,', 'we will stay home', 'we stayed home', 'if it rains,', 'If it rains'])
const answer = ['If it rains,', 'we will stay home']
const check = (slots: Slots) => checkSentence(pieces, answer, slots)

const incomplete = { ready: false, correct: false }
const wrong = { ready: true, correct: false }
const right = { ready: true, correct: true }

describe('checkSentence', () => {
  it('la respuesta vacía no está lista', () => {
    expect(check(createSlots(2))).toEqual(incomplete)
  })

  it('la respuesta incompleta no está lista, aunque lo colocado coincida', () => {
    expect(check(['p0', null])).toEqual(incomplete)
    expect(check([null, 'p1'])).toEqual(incomplete)
  })

  it('acepta el orden correcto', () => {
    expect(check(['p0', 'p1'])).toEqual(right)
  })

  it.each<[string, Slots]>([
    ['orden invertido', ['p1', 'p0']],
    ['pieza distractora', ['p0', 'p2']],
    ['mayúsculas distintas', ['p3', 'p1']],
    ['puntuación distinta', ['p4', 'p1']],
  ])('marca incorrecta una respuesta completa: %s', (_, slots) => {
    expect(check(slots)).toEqual(wrong)
  })

  it('no normaliza espacios', () => {
    expect(checkSentence(createPieces(['go ']), ['go'], ['p0'])).toEqual(wrong)
  })

  it('compara textos, así las piezas repetidas son intercambiables', () => {
    const repeated = createPieces(['very', 'good', 'very'])
    const target = ['very', 'very', 'good']
    expect(checkSentence(repeated, target, ['p0', 'p2', 'p1'])).toEqual(right)
    expect(checkSentence(repeated, target, ['p2', 'p0', 'p1'])).toEqual(right)
    expect(checkSentence(repeated, target, ['p0', 'p1', 'p2'])).toEqual(wrong)
  })

  it.each([1, 3, 8])('funciona con %i ranuras', (count) => {
    const words = Array.from({ length: count }, (_, index) => `w${index}`)
    const all = createPieces(words)
    const ids = all.map((piece) => piece.id)
    expect(checkSentence(all, words, ids)).toEqual(right)
    expect(checkSentence(all, words, [...ids.slice(1), null])).toEqual(incomplete)
  })

  it('sin ranuras nunca está lista', () => {
    expect(checkSentence(pieces, [], [])).toEqual(incomplete)
  })

  it.each<[string, Slots]>([
    ['id inexistente', ['p0', 'p99']],
    ['la misma pieza dos veces', ['p0', 'p0']],
    ['menos ranuras que la respuesta', ['p0']],
    ['más ranuras que la respuesta', ['p0', 'p1', 'p2']],
  ])('rechaza un estado inválido: %s', (_, slots) => {
    expect(check(slots)).toEqual(incomplete)
  })
})
