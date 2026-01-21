function isPerfectMatch(board, target) {
  if (!board || !target) return false;
  return board.join() === target.join();
}
