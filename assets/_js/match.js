/*
 * 試合の組み合わせ
 */
export class Match {
	#number;
	#pair1;
	#pair2;
	#player = [];
	#group;

	constructor(number, pair1, pair2) {
		this.#number = number
		this.#pair1 = pair1
		this.#pair2 = pair2
		this.#player[0] = this.getPlayer1()
		this.#player[1] = this.getPlayer2()
		this.#player[2] = this.getPlayer3()
		this.#player[3] = this.getPlayer4()
		this.#player.sort()
		this.#group = ''
		for (let i = 0; i < this.#player.length; i++) {
			if (this.#group !== '') {
				this.#group += '-'
			}
			this.#group += this.#player[i]
		}
	}

	getNo() {
		return this.#number
	}

	getPair1() {
		return this.#pair1
	}

	getPair2() {
		return this.#pair2
	}

	getPlayer1() {
		return this.#pair1.getPlayer1()
	}

	getPlayer2() {
		return this.#pair1.getPlayer2()
	}

	getPlayer3() {
		return this.#pair2.getPlayer1()
	}

	getPlayer4() {
		return this.#pair2.getPlayer2()
	}

	getPairNo1() {
		return this.#pair1.getNo()
	}

	getPairNo2() {
		return this.#pair2.getNo()
	}

	getGroup() {
		return this.#group
	}

	contains(num) {
		if (this.getPlayer1() === num || this.getPlayer2() === num || this.getPlayer3() === num || this.getPlayer4() === num) {
			return true
		} else {
			return false
		}
	}
}
