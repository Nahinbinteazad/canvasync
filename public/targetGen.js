const SIZE = 20;

// Return empty board
function emptyBoard() {
    return new Array(SIZE*SIZE).fill("#fff");
}

// Flower target
function flower() {
    const b = emptyBoard();
    const coords = [
        [10,10],[10,11],[11,10],[11,11],
        [9,10],[10,9],[11,9],[12,10],[11,12]
    ];
    coords.forEach(([x,y]) => b[y*SIZE + x] = "#ff0"); // yellow pixels
    return b;
}

// Bee target
function bee() {
    const b = emptyBoard();
    const coords = [
        [9,9],[10,9],[11,9],
        [9,10],[10,10],[11,10],
        [10,11]
    ];
    coords.forEach(([x,y]) => b[y*SIZE + x] = "#000"); // black pixels
    return b;
}

// Car target
function car() {
    const b = emptyBoard();
    const coords = [];
    for(let x=6;x<14;x++) coords.push([x,10],[x,11]); // car body
    coords.push([7,9],[8,9],[9,9],[10,9]); // roof
    coords.forEach(([x,y]) => b[y*SIZE+x]="#f00"); // red car
    return b;
}

function randomTarget() {
    const arr = [flower, bee, car];
    return arr[Math.floor(Math.random()*arr.length)]();
}
