/** 窄螢幕（單欄）時，清單在上、內容在下：點了清單就把內容捲進畫面，不然看起來像沒反應 */
export function revealOnNarrow(id: string) {
  if (!window.matchMedia('(max-width: 1023px)').matches) return
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
