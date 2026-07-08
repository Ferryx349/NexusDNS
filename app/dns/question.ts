import { Buffer } from "buffer";

export enum DNSType {
	A = 1,
	NS = 2,
}

export enum DNSClass {
	IN = 1,
}

export interface IDNSQuestion {
	name: string;
	type: DNSType;
	classCode: DNSClass;
}

export function encodeName(name: string): Buffer {
	const labels = name.split(".").map((label) =>
		Buffer.concat([Buffer.from([label.length]), Buffer.from(label, "ascii")]),
	);
	return Buffer.concat([...labels, Buffer.from([0])]);
}

export function readName(buffer: Buffer, offset: number): { name: string; nextOffset: number } {
	const labels: string[] = [];
	let pos = offset;

	while (true) {
		const len = buffer.readUInt8(pos);
		pos++;
		if (len === 0) break;
		labels.push(buffer.subarray(pos, pos + len).toString("ascii"));
		pos += len;
	}

	return { name: labels.join("."), nextOffset: pos };
}

export class DNSQuestion {
	static read(buffer: Buffer, offset: number): { question: IDNSQuestion; nextOffset: number } {
		const { name, nextOffset: afterName } = readName(buffer, offset);
		const type = buffer.readUInt16BE(afterName);
		const classCode = buffer.readUInt16BE(afterName + 2);

		return {
			question: { name, type, classCode },
			nextOffset: afterName + 4,
		};
	}

	static write(questions: IDNSQuestion[]): Buffer {
		return Buffer.concat(
			questions.map((question) => {
				const nameBuf = encodeName(question.name);
				const typeAndClass = Buffer.alloc(4);
				typeAndClass.writeUInt16BE(question.type, 0);
				typeAndClass.writeUInt16BE(question.classCode, 2);
				return Buffer.concat([nameBuf, typeAndClass]);
			}),
		);
	}
}

export default DNSQuestion;
