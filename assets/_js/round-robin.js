import {Pair} from "./pair";
import {Match} from "./match";

export class RoundRobin {

	#currentPlayersNum;
	#pairs = []; //ペアの全組み合わせ
	#matches = []; //試合の全組み合わせ
	#maxMatchNum;

	//重み付けのために出場回数などを保持する
	#playerGameCount = {}; //プレイヤー毎の試合出場回数
	#serverGameCount = {}; //プレイヤー毎のサーブした試合出場回数
	#pairGameCount = {}; //ペア（サーブの有無あり）毎の試合出場回数
	#pairGroupGameCount = {}; //ペアグループ（1-2,2-1を同一とする）毎の試合出場回数
	#matchGroupGameCount = {}; //マッチグループ毎の出場回数


	/**
	 * 初期化処理
	 * 最初に人数を選択したとき
	 */
	init(playersNum) {
		this.#currentPlayersNum = playersNum;

		//ペアの全組合せを生成する
		for (let i = 1; i <= playersNum; i++) {
			for (let j = 1; j <= playersNum; j++) {
				if (i !== j) {
					this.#pairs.push(new Pair(this.#pairs.length, i, j));
				}
			}
		}
		//console.log(this.#pairs);

		//試合の全組合せを生成する
		for (let i = 0; i < this.#pairs.length; i++) {
			for (let j = i + 1; j < this.#pairs.length; j++) {
				const pair1 = this.#pairs[i];
				const pair2 = this.#pairs[j];
				if (!pair1.contains(pair2.getPlayer1()) && !pair1.contains(pair2.getPlayer2())) {
					this.#matches.push(new Match(this.#matches.length, pair1, pair2))
				}
			}
		}
		//console.log(this.#matches);

		this.#maxMatchNum = this.#matches.length;

		for (let i = 1; i <= playersNum; i++) {
			this.#playerGameCount[i] = 0;
			this.#serverGameCount[i] = 0;
		}

		for (let i = 0; i < this.#pairs.length; i++) {
			this.#pairGameCount[i] = 0;
			let group = this.#pairs[i].getGroup();
			this.#pairGroupGameCount[group] = 0;
		}

		for (let i = 0; i < this.#matches.length; i++) {
			let group = this.#matches[i].getGroup();
			this.#matchGroupGameCount[group] = 0;
		}
	}

	/**
	 * 2回目以降に人数を選択したとき
	 */
	addPlayers(newPlayersNum) {
		//追加プレイヤーとのペアの組み合わせを生成
		const newPairs = [];
		for (let i = 1; i <= newPlayersNum; i++) {
			for (let j = 1; j <= newPlayersNum; j++) {
				if (i !== j) {
					if ((i <= this.#currentPlayersNum && j > this.#currentPlayersNum) || (i > this.#currentPlayersNum && j <= this.#currentPlayersNum)) {
						newPairs.push(new Pair(this.#pairs.length + newPairs.length, i, j));
					}
				}
			}
		}
		this.#pairs = this.#pairs.concat(newPairs);
		//console.log(this.#pairs);

		//追加プレイヤーとの試合の組み合わせを生成
		const newMatches = [];
		for (let i = 0; i < this.#pairs.length; i++) {
			for (let j = i + 1; j < this.#pairs.length; j++) {
				const pair1 = this.#pairs[i];
				const pair2 = this.#pairs[j];
				if (!pair1.contains(pair2.getPlayer1()) && !pair1.contains(pair2.getPlayer2())) {
					if (pair1.getPlayer1() > this.#currentPlayersNum || pair1.getPlayer2() > this.#currentPlayersNum || pair2.getPlayer1() > this.#currentPlayersNum || pair2.getPlayer2() > this.#currentPlayersNum) {
						newMatches.push(new Match(this.#maxMatchNum + newMatches.length, pair1, pair2))
					}
				}
			}
		}
		//console.log(newMatches);
		this.#matches = this.#matches.concat(newMatches);
		//console.log(this.#matches);

		//プレイ履歴から最小回数を抽出する
		let minPlayerGameCount = Number.MAX_SAFE_INTEGER;
		let minServerGameCount = Number.MAX_SAFE_INTEGER;
		let minPairGameCount = Number.MAX_SAFE_INTEGER;
		let minPairGroupGameCount = Number.MAX_SAFE_INTEGER;
		let minMatchGroupGameCount = Number.MAX_SAFE_INTEGER;

		for (const key in this.#playerGameCount) {
			if (minPlayerGameCount > this.#playerGameCount[key]) {
				minPlayerGameCount = this.#playerGameCount[key];
			}
			if (minServerGameCount > this.#serverGameCount[key]) {
				minServerGameCount = this.#serverGameCount[key];
			}
		}
		//途中参加のプレイヤーがすぐにプレイできるように、1回少なくする
		if (minPlayerGameCount >= 1) minPlayerGameCount -= 1;
		// if (minServerGameCount >= 1) minServerGameCount -= 1;

		for (const key in this.#pairGameCount) {
			if (minPairGameCount > this.#pairGameCount[key]) {
				minPairGameCount = this.#pairGameCount[key];
			}
		}
		for (const key in this.#pairGroupGameCount) {
			if (minPairGroupGameCount > this.#pairGroupGameCount[key]) {
				minPairGroupGameCount = this.#pairGroupGameCount[key];
			}
		}
		for (const key in this.#matchGroupGameCount) {
			if (minMatchGroupGameCount > this.#matchGroupGameCount[key]) {
				minMatchGroupGameCount = this.#matchGroupGameCount[key];
			}
		}

		//各種カウントに新規プレイヤーを追加
		for (let i = this.#currentPlayersNum + 1; i <= newPlayersNum; i++) {
			this.#playerGameCount[i] = minPlayerGameCount;
			this.#serverGameCount[i] = minServerGameCount;
		}

		for (let i = 0; i < newPairs.length; i++) {
			const n = newPairs[i].getNo();
			this.#pairGameCount[n] = minPairGameCount;
			let group = newPairs[i].getGroup();
			this.#pairGroupGameCount[group] = minPairGroupGameCount;
		}

		for (let i = 0; i < newMatches.length; i++) {
			let group = newMatches[i].getGroup();
			this.#matchGroupGameCount[group] = minMatchGroupGameCount;
		}

		//プレイヤー人数を再設定
		this.#currentPlayersNum = newPlayersNum;
	}

	/**
	 * リストから試合を選択する
	 */
	getMatch(isRecordHistory = true) {
		// マッチ毎に優先度を計算し、候補となる試合（candidateMatches）を生成する
		let minPriority = Number.MAX_SAFE_INTEGER; //優先順 最大値をセットしておく
		let candidateMatches = []; //候補となる試合

		for (let i = 0; i < this.#matches.length; i++) {
			const match = this.#matches[i];

			//ウェイトはいい感じにバラけるように手動で調整

			// プレイヤー毎の試合出場回数
			const player1 = this.#playerGameCount[match.getPlayer1()] * 2;
			const player2 = this.#playerGameCount[match.getPlayer2()] * 2;
			const player3 = this.#playerGameCount[match.getPlayer3()] * 2;
			const player4 = this.#playerGameCount[match.getPlayer4()] * 2;

			// サーブをした回数
			const server1 = this.#serverGameCount[match.getPlayer1()];
			const server2 = this.#serverGameCount[match.getPlayer3()];

			// ペア毎の試合出場回数
			const pair1 = this.#pairGameCount[match.getPairNo1()];
			const pair2 = this.#pairGameCount[match.getPairNo2()];

			// グループ毎の試合出場回数
			const pairGroup1 = this.#pairGroupGameCount[match.getPair1().getGroup()];
			const pairGroup2 = this.#pairGroupGameCount[match.getPair2().getGroup()];
			const matchGroup = this.#matchGroupGameCount[match.getGroup()] * 2;

			// マッチの優先度を算出
			const priority = player1 + player2 + player3 + player4 + server1 + server2 + pair1 + pair2 + pairGroup1 + pairGroup2 + matchGroup;

			if (minPriority >= priority) {
				if (minPriority > priority) {
					minPriority = priority
					candidateMatches = []
				}
				candidateMatches.push(match);
			}
		}

		//最優先（＝優先度の算出値が低い）のマッチを決定する
		let minMatch = null;
		let minMatchNo = Number.MAX_SAFE_INTEGER;
		for (let i = 0; i < candidateMatches.length; i++) {
			const candidateMatch = candidateMatches[i]
			//優先度が同一の組合せがあった場合は、組合わせ番号の若い方を優先する。
			if (minMatchNo > candidateMatch.getNo()) {
				minMatchNo = candidateMatch.getNo();
				minMatch = candidateMatch;
			}
		}

		//組合わせ決定に伴い、各種後処理を行う
		//結果を登録
		const result = [minMatch.getPlayer1(), minMatch.getPlayer2(), minMatch.getPlayer3(), minMatch.getPlayer4()];

		//履歴を記録する
		if (isRecordHistory) {
			//試合の全組み合わせからの削除
			const index = this.#matches.indexOf(minMatch);
			this.#matches.splice(index, 1);

			//プレイヤー毎の試合出場回数の更新
			this.#playerGameCount[minMatch.getPlayer1()] += 1;
			this.#playerGameCount[minMatch.getPlayer2()] += 1;
			this.#playerGameCount[minMatch.getPlayer3()] += 1;
			this.#playerGameCount[minMatch.getPlayer4()] += 1;
			//サーバーごとの試合出場回数の更新
			this.#serverGameCount[minMatch.getPlayer1()] += 1;
			this.#serverGameCount[minMatch.getPlayer3()] += 1;
			//ペア毎の試合出場回数の更新
			this.#pairGameCount[minMatch.getPairNo1()] += 1;
			this.#pairGameCount[minMatch.getPairNo2()] += 1;
			//ペアグループ毎の試合出場回数の更新
			this.#pairGroupGameCount[minMatch.getPair1().getGroup()] += 1;
			this.#pairGroupGameCount[minMatch.getPair2().getGroup()] += 1;
			//マッチグループ毎の試合出場回数の更新
			this.#matchGroupGameCount[minMatch.getGroup()] += 1;

			// console.log('playerGameCount:', this.#playerGameCount);
			// console.log('serverGameCount:', this.#serverGameCount);
			// console.log('pairGameCount:', this.#pairGameCount);
			// console.log('pairGroupGameCount:', this.#pairGroupGameCount);
			// console.log('matchGroupGameCount:', this.#matchGroupGameCount);
			// console.log("------");
		}

		return result;
	}

	getTotal() {
		return {"playerGameCount": this.#playerGameCount, "serverGameCount": this.#serverGameCount}
	}
}
