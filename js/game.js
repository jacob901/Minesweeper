'use strict'

var gBoard
var gLevel = {
    SIZE: 4,
    MINES: 2
}
var gGame = {
    isOn: false,
    revealedCount: 0,
    markedCount: 0,
    secsPassed: 0,
    isFirstClick: true
}
var gStartTime
var gTimerInterval

function onInit() {
    gBoard = buildBoard()
    renderBoard(gBoard)
    resetGame()
    updateSmiley('😀')
}

function buildBoard() {
    const size = gLevel.SIZE
    const board = []

    for (var i = 0; i < size; i++) {
        board.push([])
        for (var j = 0; j < size; j++) {
            board[i][j] = {
                minesAroundCount: 0,
                isRevealed: false,
                isMine: false,
                isMarked: false
            }
        }
    }

    return board
}

function placeMines(firstClickI, firstClickJ) {
    var minesPlaced = 0
    var size = gLevel.SIZE
    
    while (minesPlaced < gLevel.MINES) {
        var i = getRandomInt(0, size)
        var j = getRandomInt(0, size)
        
        if ((i === firstClickI && j === firstClickJ) || gBoard[i][j].isMine) {
            continue
        }
        
        gBoard[i][j].isMine = true
        minesPlaced++
    }
    
    setMinesNegsCount(gBoard)
}

function setMinesNegsCount(board) {
    for (var i = 0; i < board.length; i++) {
        for (var j = 0; j < board[i].length; j++) {
            var cell = board[i][j]
            if (!cell.isMine) {
                cell.minesAroundCount = countNeighborMines(board, i, j)
            }
        }
    }
}

function countNeighborMines(board, cellI, cellJ) {
    var minesCount = 0
    
    for (var i = cellI - 1; i <= cellI + 1; i++) {
        if (i < 0 || i >= board.length) continue
        
        for (var j = cellJ - 1; j <= cellJ + 1; j++) {
            if (j < 0 || j >= board[i].length) continue
            if (i === cellI && j === cellJ) continue
            
            if (board[i][j].isMine) {
                minesCount++
            }
        }
    }
    
    return minesCount
}

function renderBoard(board) {
    var strHTML = ''
    
    for (var i = 0; i < board.length; i++) {
        strHTML += '<tr>'
        
        for (var j = 0; j < board[i].length; j++) {
            var cell = board[i][j]
            var cellClass = `cell cell-${i}-${j}`
            var cellContent = ''
            
            if (cell.isRevealed) {
                cellClass += ' revealed'
                if (cell.isMine) {
                    cellClass += ' mine'
                    cellContent = '💣'
                } else if (cell.minesAroundCount > 0) {
                    cellClass += ` num-${cell.minesAroundCount}`
                    cellContent = cell.minesAroundCount
                }
            } else if (cell.isMarked) {
                cellClass += ' marked'
                cellContent = '🚩'
            }
            
            strHTML += `<td class="${cellClass}" 
                           onclick="onCellClicked(this, ${i}, ${j})" 
                           oncontextmenu="onCellMarked(event, this, ${i}, ${j})">
                           ${cellContent}
                       </td>`
        }
        
        strHTML += '</tr>'
    }
    
    const elBoard = document.querySelector('.board')
    elBoard.innerHTML = strHTML
}

function onCellClicked(elCell, i, j) {
    console.log('clicked cell:', i, j)
    if (!gGame.isOn) return
    
    var cell = gBoard[i][j]
    
    if (cell.isRevealed || cell.isMarked) return
    
    if (gGame.isFirstClick) {
        placeMines(i, j)
        gGame.isFirstClick = false
        startTimer()
    }
    
    cell.isRevealed = true
    gGame.revealedCount++
    
    if (cell.isMine) {
        console.log('mine!')
        updateSmiley('😵')
        revealAllMines()
        gameOver(false)
        return
    }
    
    if (cell.minesAroundCount === 0) {
        expandReveal(i, j)
    }
    
    renderBoard(gBoard)
    checkGameOver()
}

function onCellMarked(event, elCell, i, j) {
    event.preventDefault()
    
    if (!gGame.isOn) return
    
    var cell = gBoard[i][j]
    
    if (cell.isRevealed) return
    
    if (cell.isMarked) {
        cell.isMarked = false
        gGame.markedCount--
    } else {
        cell.isMarked = true
        gGame.markedCount++
    }
    
    renderBoard(gBoard)
    updateMinesLeft()
    checkGameOver()
}

function expandReveal(cellI, cellJ) {
    for (var i = cellI - 1; i <= cellI + 1; i++) {
        if (i < 0 || i >= gBoard.length) continue
        
        for (var j = cellJ - 1; j <= cellJ + 1; j++) {
            if (j < 0 || j >= gBoard[i].length) continue
            if (i === cellI && j === cellJ) continue
            
            var cell = gBoard[i][j]
            
            if (!cell.isRevealed && !cell.isMarked && !cell.isMine) {
                cell.isRevealed = true
                gGame.revealedCount++
            }
        }
    }
}

function checkGameOver() {
    var totalCells = gLevel.SIZE * gLevel.SIZE
    var safeCells = totalCells - gLevel.MINES
    
    console.log('checking win condition:', gGame.revealedCount, 'of', safeCells)
    if (gGame.revealedCount === safeCells) {
        console.log('YOU WIN!')
        updateSmiley('😎')
        gameOver(true)
    }
}

function gameOver(isVictory) {
    gGame.isOn = false
    clearInterval(gTimerInterval)
    
    if (isVictory) {
        setTimeout(() => alert('Victory! You cleared the minefield!'), 100)
    } else {
        setTimeout(() => alert('Game Over! You stepped on a mine!'), 100)
    }
}

function revealAllMines() {
    for (var i = 0; i < gBoard.length; i++) {
        for (var j = 0; j < gBoard[i].length; j++) {
            if (gBoard[i][j].isMine) {
                gBoard[i][j].isRevealed = true
            }
        }
    }
    renderBoard(gBoard)
}

function resetGame() {
    gGame.isOn = true
    gGame.revealedCount = 0
    gGame.markedCount = 0
    gGame.secsPassed = 0
    gGame.isFirstClick = true
    clearInterval(gTimerInterval)
    updateTimer()
    updateMinesLeft()
}

function setLevel(size, mines) {
    gLevel.SIZE = size
    gLevel.MINES = mines
    
    var buttons = document.querySelectorAll('.level-btn')
    buttons.forEach(btn => btn.classList.remove('active'))
    event.target.classList.add('active')
    
    onInit()
}

function startTimer() {
    gStartTime = Date.now()
    gTimerInterval = setInterval(() => {
        gGame.secsPassed = Math.floor((Date.now() - gStartTime) / 1000)
        updateTimer()
    }, 1000)
}

function updateTimer() {
    var timeStr = gGame.secsPassed.toString().padStart(3, '0')
    document.querySelector('#timer').innerText = timeStr
}

function updateMinesLeft() {
    var minesLeft = gLevel.MINES - gGame.markedCount
    document.querySelector('#mines-left').innerText = minesLeft
}

function updateSmiley(face) {
    document.querySelector('.smiley-btn').innerText = face
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min
}