/*
 * ペアの組み合わせ
 */
export class Pair {
	#number;
	#player1;
	#player2;
	#group;

	constructor(number, player1, player2) {
		this.#number = number
		this.#player1 = player1
		this.#player2 = player2
		this.#group = ''
		if (this.#player1 < this.#player2) {
			this.#group = this.#player1 + '-' + this.#player2
		} else if (this.#player1 > this.#player2) {
			this.#group = this.#player2 + '-' + this.#player1
		}
	}

	getNo() {
		return this.#number
	}

	getPlayer1() {
		return this.#player1
	}

	getPlayer2() {
		return this.#player2
	}

	getGroup() {
		return this.#group
	}

	contains(num) {
		if (this.#player1 === num || this.#player2 === num) {
			return true
		} else {
			return false;
		}
	}
}
