import {RoundRobin} from "./round-robin";

/**
 * ダブルスの組み合わせ
 */
export class Doubles {

	#roundRobin;

	#matchCount = 1;
	#bodyDOM = document.querySelector("body");
	#matchesUL = document.querySelector("#matches ul");
	#matchPrefab = document.querySelector("#matches .prefab");
	#totalPlayDOM = document.querySelector("#total .play p");
	#totalServeDOM = document.querySelector("#total .serve p");
	#playersBtns = document.querySelectorAll("#players button");

	#isSelectedPlayersFirst = false;

	constructor() {
		this.#roundRobin = new RoundRobin();

		//プレイヤー人数を押したときの処理
		for (let i = 0; i < this.#playersBtns.length; i++) {
			const playersBtn = this.#playersBtns[i];
			playersBtn.addEventListener("click", (event) => {
				this.#setPlayers(event.target);
			});
		}
	}

	/**
	 * プレイヤー人数を押したときの処理
	 */
	#setPlayers(button) {
		for (let i = 0; i < this.#playersBtns.length; i++) {
			this.#playersBtns[i].classList.remove("selected");
			this.#playersBtns[i].classList.add("disable");
			if (this.#playersBtns[i] === button) {
				button.classList.remove("disable");
				button.classList.add("selected");
				break;
			}
		}

		const num = button.querySelector("em").textContent;
		const playersNum = Number(num);

		//最初にプレイヤー人数を選択したとき
		if (!this.#isSelectedPlayersFirst) {
			this.#roundRobin.init(playersNum);
			this.#showCurrentMatch(this.#roundRobin.getMatch());
			this.#showNextMatch(this.#roundRobin.getMatch(false));
			this.#showTotal(this.#roundRobin.getTotal());
			this.#scrollToBottom();

			document.querySelector("body").classList.add("selected-players");
			this.#isSelectedPlayersFirst = true;
		}
		//2回目以降にプレイヤー人数を選択したとき
		else {
			this.#roundRobin.addPlayers(playersNum);
			this.#changeNextMatch(this.#roundRobin.getMatch(false));
		}
	}

	/**
	 * 現在の試合を表示
	 */
	#showCurrentMatch(match) {
		//現在の試合が表示されている場合は過去のものにする
		const currentDOM = document.querySelector("#matches .current");
		if (currentDOM) {
			currentDOM.classList.remove("current");
		}
		const nextDOM = document.querySelector("#matches .next");
		//次の試合が表示されている場合は、切り替え
		if (nextDOM) {
			nextDOM.classList.remove("next");
			nextDOM.classList.add("current");
			nextDOM.querySelector(".number").textContent = this.#matchCount++;
		}
		//次の試合が表示されていない場合は、新規作成
		else {
			const newDOM = this.#matchPrefab.cloneNode(true);
			newDOM.classList.remove("prefab");
			newDOM.classList.add("current");

			for (let i = 0; i < match.length; i++) {
				newDOM.querySelector(".player" + (i + 1)).textContent = match[i];
			}
			newDOM.querySelector(".number").textContent = this.#matchCount++;

			this.#matchesUL.appendChild(newDOM);
		}
	}

	/**
	 * 次の試合を表示
	 */
	#showNextMatch(match) {
		const newLi = this.#matchPrefab.cloneNode(true);
		newLi.classList.remove("prefab");
		newLi.classList.add("next");

		for (let i = 0; i < match.length; i++) {
			newLi.querySelector(".player" + (i + 1)).textContent = match[i];
		}
		newLi.querySelector(".number").textContent = this.#matchCount;

		this.#matchesUL.appendChild(newLi);

		//クリックイベントを追加
		newLi.addEventListener("click", (event) => {
			this.#showCurrentMatch(this.#roundRobin.getMatch());
			this.#showNextMatch(this.#roundRobin.getMatch(false));
			this.#showTotal(this.#roundRobin.getTotal());
			this.#scrollToBottom();
		});
	}

	/**
	 * 次の試合を書き換える
	 */
	#changeNextMatch(match) {
		console.log(match);
		const nextDOM = document.querySelector("#matches .next");
		if (!nextDOM) return;

		for (let i = 0; i < match.length; i++) {
			nextDOM.querySelector(".player" + (i + 1)).textContent = match[i];
		}
	}


	/**
	 * プレイ回数などの集計を表示
	 */
	#showTotal(totals) {
		let playStr = "";
		let serveStr = "";
		for (const key in totals.playerGameCount) {
			playStr += "<span>" + key + ".<em>" + totals.playerGameCount[key] + "</em></span>";
			serveStr += "<span>" + key + ".<em>" + totals.serverGameCount[key] + "</em></span>";
		}

		this.#totalPlayDOM.innerHTML = playStr;
		this.#totalServeDOM.innerHTML = serveStr;
	}

	/**
	 * スクロールの位置を調整
	 */
	#scrollToBottom() {
		//const s = this.#bodyDOM.clientHeight - window.innerHeight;
		//window.scrollTo(0, s);
	}
}
