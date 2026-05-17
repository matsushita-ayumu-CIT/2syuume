document.addEventListener('DOMContentLoaded', () => {
    // 構成要素
    const symbols = ['🍒', '🍋', '🍇', '🔔', '💎'];
    let coins = 1000;
    let currentBet = 50;
    
    // DOM要素
    const coinCountEl = document.getElementById('coin-count');
    const messageEl = document.getElementById('message');
    const spinBtn = document.getElementById('spin-btn');
    const reels = [
        document.getElementById('reel-1'),
        document.getElementById('reel-2'),
        document.getElementById('reel-3')
    ];
    const slotMachine = document.querySelector('.slot-machine');
    
    // ジャックポットエフェクト用要素を追加
    const jackpotEffect = document.createElement('div');
    jackpotEffect.className = 'jackpot-effect';
    slotMachine.appendChild(jackpotEffect);

    const spinBtnCostEl = spinBtn.querySelector('.cost');
    const betBtns = document.querySelectorAll('.bet-btn');

    // ベット額選択のイベントリスナー
    betBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (spinBtn.disabled) return; // スピン中は変更不可
            
            betBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            currentBet = parseInt(btn.dataset.bet, 10);
            spinBtnCostEl.textContent = `(-${currentBet})`;
        });
    });

    // 初期化
    updateCoins();

    spinBtn.addEventListener('click', () => {
        if (coins < currentBet) {
            showMessage('NOT ENOUGH COINS!', 'error');
            return;
        }

        // コイン消費
        coins -= currentBet;
        updateCoins();
        
        // UIリセット
        spinBtn.disabled = true;
        reels.forEach(r => r.classList.remove('win'));
        jackpotEffect.style.animation = 'none';
        showMessage('SPINNING...', '');

        // 確率による結果の事前決定
        let hits = [];
        if (Math.random() < 1/5) hits.push({sym: '🍒', mult: 2});
        if (Math.random() < 1/10) hits.push({sym: '🍋', mult: 3});
        if (Math.random() < 1/25) hits.push({sym: '🍇', mult: 5});
        if (Math.random() < 1/50) hits.push({sym: '🔔', mult: 10});
        if (Math.random() < 1/100) hits.push({sym: '💎', mult: 50});
        
        let winSymbol = null;
        if (hits.length > 0) {
            // 複数当選の場合は倍率が高い方を優先
            hits.sort((a, b) => b.mult - a.mult);
            winSymbol = hits[0].sym;
        }

        const preCalculatedResults = [];
        if (winSymbol) {
            preCalculatedResults.push(winSymbol, winSymbol, winSymbol);
        } else {
            // ハズレの生成（3つ全てが同じにならないようにする）
            do {
                preCalculatedResults[0] = symbols[Math.floor(Math.random() * symbols.length)];
                preCalculatedResults[1] = symbols[Math.floor(Math.random() * symbols.length)];
                preCalculatedResults[2] = symbols[Math.floor(Math.random() * symbols.length)];
            } while (preCalculatedResults[0] === preCalculatedResults[1] && preCalculatedResults[1] === preCalculatedResults[2]);
        }

        // スピン開始
        const results = [];
        let completedReels = 0;

        reels.forEach((reel, index) => {
            const symbolEl = reel.querySelector('.symbol');
            reel.classList.add('spinning');
            
            // 各リールの停止タイミングをずらす (1秒, 1.5秒, 2秒)
            const stopTime = 1000 + (index * 500);
            
            // 回転中のダミー表示用のインターバル
            const spinInterval = setInterval(() => {
                symbolEl.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            }, 100);

            setTimeout(() => {
                clearInterval(spinInterval);
                reel.classList.remove('spinning');
                
                // 結果の決定
                const finalSymbol = preCalculatedResults[index];
                symbolEl.textContent = finalSymbol;
                results[index] = finalSymbol;
                
                completedReels++;
                
                // バウンドアニメーションのため、少し拡大
                symbolEl.style.transform = 'scale(1.2)';
                setTimeout(() => symbolEl.style.transform = 'scale(1)', 150);

                // 全リール停止後の判定
                if (completedReels === reels.length) {
                    checkWin(results);
                }
            }, stopTime);
        });
    });

    function checkWin(results) {
        spinBtn.disabled = false;
        
        // 3つ揃ったかチェック
        const isJackpot = results[0] === results[1] && results[1] === results[2];
        
        if (isJackpot) {
            let multiplier = 0;
            switch(results[0]) {
                case '🍒': multiplier = 2; break;
                case '🍋': multiplier = 3; break;
                case '🍇': multiplier = 5; break;
                case '🔔': multiplier = 10; break;
                case '💎': multiplier = 50; break;
            }
            const reward = currentBet * multiplier;
            
            // ジャックポット時の処理
            coins += reward;
            updateCoins();
            
            showMessage(`WIN! +${reward}`, 'jackpot');
            
            reels.forEach(r => r.classList.add('win'));
            
            // エフェクト再トリガー
            jackpotEffect.style.animation = 'none';
            jackpotEffect.offsetHeight; // リフロー
            jackpotEffect.style.animation = 'flash 1s ease-out';
            
            // コイン増加アニメーション
            coinCountEl.style.color = '#fff';
            setTimeout(() => coinCountEl.style.color = 'var(--gold)', 300);
            
        } else {
            showMessage('TRY AGAIN', '');
        }

        // コインが0枚になった場合の救済措置
        if (coins === 0) {
            setTimeout(() => {
                coins += 1000;
                updateCoins();
                showMessage('BONUS! 1000 COINS', 'jackpot');
                
                coinCountEl.style.color = '#fff';
                setTimeout(() => coinCountEl.style.color = 'var(--gold)', 300);
            }, 1000);
        }
    }

    function updateCoins() {
        coinCountEl.textContent = coins;
    }

    function showMessage(text, className) {
        messageEl.textContent = text;
        messageEl.className = 'message-area';
        if (className) {
            messageEl.classList.add(className);
        }
    }
});
