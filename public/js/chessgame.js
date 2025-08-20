const socket = io();    
const chess = new Chess();  
const boardElement = document.querySelector(".chessboard")

let draggedPiece = null;
let sourceSquare = null;
let playerRole = null;

const renderBoard = () =>{
    const board = chess.board();
    boardElement.innerHTML = "";
    board.forEach((row ,  rowindex)=>{
        row.forEach((square,squareindex)=>{
            const squareElement = document.createElement("div");
            squareElement.classList.add(
                "square",
                (rowindex + squareindex) % 2 == 0 ? "light" : "dark"
            )

            squareElement.dataset.row = rowindex;
            squareElement.dataset.col = squareindex;

            if(square){
                const pieceElement = document.createElement("div");
                pieceElement.classList.add(
                    "piece",
                    square.color === "w" ? "white" : "black"
                )
                pieceElement.innerHTML = getPieceUnicode(square);
                pieceElement.draggable = playerRole === square.color;

                pieceElement.addEventListener("dragstart",(e)=>{
                    if(pieceElement.draggable){
                        draggedPiece = pieceElement;
                        sourceSquare = { row : rowindex , col : squareindex};
                        e.dataTransfer.setData("text/plain","")
                    }
                })

                pieceElement.addEventListener("dragend",(e)=>{
                    draggedPiece = null;
                    sourceSquare = null;
                })

                squareElement.appendChild(pieceElement);
            }

            squareElement.addEventListener("dragover",(e)=>{
                e.preventDefault();
            })

            squareElement.addEventListener("drop",(e)=>{
                e.preventDefault();
                if(draggedPiece){
                        const targetSource = {
                            row : parseInt(squareElement.dataset.row),
                            col : parseInt(squareElement.dataset.col),
                        }

                        handleMove(sourceSquare, targetSource);
                }
            })
            boardElement.appendChild(squareElement);
        })
    })

    if(playerRole == 'b'){
        boardElement.classList.add("flipped");
    }else{
        boardElement.classList.remove("flipped");
    }
}

const handleMove = (source , target) =>{
    const move  = {
        from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
        to:`${String.fromCharCode(97 + target.col)}${8 - target.row}`,
        promotion : "q",
    }

    socket.emit("move",move);
}

const getPieceUnicode  = (piece) =>{
    const unicodePieces = {
  p: "\u2659", // black pawn
  r: "\u265C", // black rook
  n: "\u265E", // black knight
  b: "\u265D", // black bishop
  q: "\u265B", // black queen
  k: "\u265A", // black king

  P: "&#9817", // white pawn
  R: "\u2656", // white rook
  N: "\u2658", // white knight
  B: "\u2657", // white bishop
  Q: "\u2655", // white queen
  K: "\u2654", // white king
};

return unicodePieces[piece.type] || "";
}

socket.on("playerRole",function(role){
        playerRole = role;
        renderBoard();
})

socket.on("spectorRole",function(){
        playerRole = null;
        renderBoard();
})

socket.on("boardState",function(fen){
        chess.load(fen);
        renderBoard();
})

socket.on("move",function(move){
        chess.move(move);
        renderBoard();
})

renderBoard();