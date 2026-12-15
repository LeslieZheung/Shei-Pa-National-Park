/** 區塊之間的小訊號（不用全域狀態管理） */
export const SHOW_SPECIES = 'sheipa:show-species'

/** 別的區塊（例如林業專區）要打開某一種物種卡：代表物種選到它、捲過來 */
export function showSpecies(id: string) {
  window.dispatchEvent(new CustomEvent<string>(SHOW_SPECIES, { detail: id }))
}
