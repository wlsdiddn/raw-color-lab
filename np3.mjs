/* nikon-flexible-color-picture-control 1.0.0 — MIT License, Copyright (c) 2025 TOMIKAWA Sotaro. https://github.com/ssssota/nikon-flexible-color-picture-control */
//#region src/base.ts
const base = Object.freeze([
	78,
	67,
	80,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	0,
	4,
	48,
	51,
	49,
	48,
	0,
	0,
	2,
	0,
	0,
	0,
	0,
	20,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	3,
	0,
	0,
	0,
	0,
	2,
	0,
	32,
	0,
	0,
	4,
	0,
	0,
	0,
	0,
	2,
	0,
	0,
	0,
	0,
	5,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	6,
	0,
	0,
	0,
	0,
	2,
	136,
	4,
	0,
	0,
	7,
	0,
	0,
	0,
	0,
	2,
	130,
	4,
	0,
	0,
	8,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	9,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	10,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	11,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	12,
	0,
	0,
	0,
	0,
	2,
	255,
	0,
	0,
	0,
	13,
	0,
	0,
	0,
	0,
	2,
	255,
	0,
	0,
	0,
	14,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	15,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	16,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	17,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	18,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	19,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	20,
	0,
	0,
	0,
	0,
	2,
	128,
	1,
	0,
	0,
	21,
	0,
	0,
	0,
	0,
	2,
	255,
	10,
	0,
	0,
	22,
	0,
	0,
	0,
	0,
	2,
	132,
	4,
	0,
	0,
	23,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	24,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	25,
	0,
	0,
	0,
	0,
	2,
	128,
	1,
	0,
	0,
	26,
	0,
	0,
	0,
	0,
	2,
	128,
	1,
	0,
	0,
	27,
	0,
	0,
	0,
	0,
	2,
	128,
	1,
	0,
	0,
	28,
	0,
	0,
	0,
	0,
	2,
	128,
	1,
	0,
	0,
	29,
	0,
	0,
	0,
	0,
	2,
	128,
	1,
	0,
	0,
	30,
	0,
	0,
	0,
	0,
	2,
	128,
	1,
	0,
	0,
	31,
	0,
	0,
	0,
	0,
	28,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	1,
	1,
	1,
	0,
	0,
	0,
	32,
	0,
	0,
	0,
	0,
	20,
	128,
	0,
	128,
	128,
	128,
	0,
	128,
	128,
	128,
	0,
	128,
	128,
	1,
	1,
	1,
	0,
	178,
	1,
	128,
	1,
	0,
	0,
	0,
	0
]);
const baseWithToneCurve = Object.freeze([
	78,
	67,
	80,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	0,
	4,
	48,
	51,
	49,
	48,
	0,
	0,
	2,
	0,
	0,
	0,
	0,
	20,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	3,
	0,
	0,
	0,
	0,
	2,
	0,
	32,
	0,
	0,
	4,
	0,
	0,
	0,
	0,
	2,
	0,
	0,
	0,
	0,
	5,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	6,
	0,
	0,
	0,
	0,
	2,
	136,
	4,
	0,
	0,
	7,
	0,
	0,
	0,
	0,
	2,
	130,
	4,
	0,
	0,
	8,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	9,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	10,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	11,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	12,
	0,
	0,
	0,
	0,
	2,
	255,
	0,
	0,
	0,
	13,
	0,
	0,
	0,
	0,
	2,
	255,
	0,
	0,
	0,
	14,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	15,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	16,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	17,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	18,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	19,
	0,
	0,
	0,
	0,
	2,
	255,
	1,
	0,
	0,
	20,
	0,
	0,
	0,
	0,
	2,
	128,
	1,
	0,
	0,
	21,
	0,
	0,
	0,
	0,
	2,
	255,
	10,
	0,
	0,
	22,
	0,
	0,
	0,
	0,
	2,
	132,
	4,
	0,
	0,
	23,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	24,
	0,
	0,
	0,
	0,
	2,
	255,
	4,
	0,
	0,
	25,
	0,
	0,
	0,
	0,
	2,
	1,
	1,
	0,
	0,
	26,
	0,
	0,
	0,
	0,
	2,
	1,
	1,
	0,
	0,
	27,
	0,
	0,
	0,
	0,
	2,
	1,
	1,
	0,
	0,
	28,
	0,
	0,
	0,
	0,
	2,
	1,
	1,
	0,
	0,
	29,
	0,
	0,
	0,
	0,
	2,
	1,
	1,
	0,
	0,
	30,
	0,
	0,
	0,
	0,
	2,
	128,
	1,
	0,
	0,
	31,
	0,
	0,
	0,
	0,
	28,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	128,
	1,
	1,
	1,
	0,
	0,
	0,
	32,
	0,
	0,
	0,
	0,
	20,
	128,
	0,
	128,
	128,
	128,
	0,
	128,
	128,
	128,
	0,
	128,
	128,
	1,
	1,
	1,
	0,
	178,
	1,
	128,
	1,
	0,
	0,
	0,
	2,
	0,
	0,
	2,
	66,
	73,
	48,
	0,
	255,
	0,
	255,
	1,
	0,
	2,
	0,
	0,
	255,
	255,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	128,
	1,
	0,
	1,
	128,
	2,
	0,
	2,
	128,
	3,
	0,
	3,
	128,
	4,
	0,
	4,
	128,
	5,
	0,
	5,
	128,
	6,
	0,
	6,
	128,
	7,
	0,
	7,
	128,
	8,
	0,
	8,
	128,
	9,
	0,
	9,
	128,
	10,
	0,
	10,
	128,
	11,
	0,
	11,
	128,
	12,
	0,
	12,
	128,
	13,
	0,
	13,
	128,
	14,
	0,
	14,
	128,
	15,
	0,
	15,
	128,
	16,
	0,
	16,
	128,
	17,
	0,
	17,
	128,
	18,
	0,
	18,
	128,
	19,
	0,
	19,
	128,
	20,
	0,
	20,
	128,
	21,
	0,
	21,
	128,
	22,
	0,
	22,
	128,
	23,
	0,
	23,
	128,
	24,
	0,
	24,
	128,
	25,
	0,
	25,
	128,
	26,
	0,
	26,
	128,
	27,
	0,
	27,
	128,
	28,
	0,
	28,
	128,
	29,
	0,
	29,
	128,
	30,
	0,
	30,
	128,
	31,
	0,
	31,
	128,
	32,
	0,
	32,
	128,
	33,
	0,
	33,
	128,
	34,
	0,
	34,
	128,
	35,
	0,
	35,
	128,
	36,
	0,
	36,
	128,
	37,
	0,
	37,
	128,
	38,
	0,
	38,
	128,
	39,
	0,
	39,
	128,
	40,
	0,
	40,
	128,
	41,
	0,
	41,
	128,
	42,
	0,
	42,
	128,
	43,
	0,
	43,
	128,
	44,
	0,
	44,
	128,
	45,
	0,
	45,
	128,
	46,
	0,
	46,
	128,
	47,
	0,
	47,
	128,
	48,
	0,
	48,
	128,
	49,
	0,
	49,
	128,
	50,
	0,
	50,
	128,
	51,
	0,
	51,
	128,
	52,
	0,
	52,
	128,
	53,
	0,
	53,
	128,
	54,
	0,
	54,
	128,
	55,
	0,
	55,
	128,
	56,
	0,
	56,
	128,
	57,
	0,
	57,
	128,
	58,
	0,
	58,
	128,
	59,
	0,
	59,
	128,
	60,
	0,
	60,
	128,
	61,
	0,
	61,
	128,
	62,
	0,
	62,
	128,
	63,
	0,
	63,
	128,
	64,
	0,
	64,
	127,
	64,
	255,
	65,
	127,
	65,
	255,
	66,
	127,
	66,
	255,
	67,
	127,
	67,
	255,
	68,
	127,
	68,
	255,
	69,
	127,
	69,
	255,
	70,
	127,
	70,
	255,
	71,
	127,
	71,
	255,
	72,
	127,
	72,
	255,
	73,
	127,
	73,
	255,
	74,
	127,
	74,
	255,
	75,
	127,
	75,
	255,
	76,
	127,
	76,
	255,
	77,
	127,
	77,
	255,
	78,
	127,
	78,
	255,
	79,
	127,
	79,
	255,
	80,
	127,
	80,
	255,
	81,
	127,
	81,
	255,
	82,
	127,
	82,
	255,
	83,
	127,
	83,
	255,
	84,
	127,
	84,
	255,
	85,
	127,
	85,
	255,
	86,
	127,
	86,
	255,
	87,
	127,
	87,
	255,
	88,
	127,
	88,
	255,
	89,
	127,
	89,
	255,
	90,
	127,
	90,
	255,
	91,
	127,
	91,
	255,
	92,
	127,
	92,
	255,
	93,
	127,
	93,
	255,
	94,
	127,
	94,
	255,
	95,
	127,
	95,
	255,
	96,
	127,
	96,
	255,
	97,
	127,
	97,
	255,
	98,
	127,
	98,
	255,
	99,
	127,
	99,
	255,
	100,
	127,
	100,
	255,
	101,
	127,
	101,
	255,
	102,
	127,
	102,
	255,
	103,
	127,
	103,
	255,
	104,
	127,
	104,
	255,
	105,
	127,
	105,
	255,
	106,
	127,
	106,
	255,
	107,
	127,
	107,
	255,
	108,
	127,
	108,
	255,
	109,
	127,
	109,
	255,
	110,
	127,
	110,
	255,
	111,
	127,
	111,
	255,
	112,
	127,
	112,
	255,
	113,
	127,
	113,
	255,
	114,
	127,
	114,
	255,
	115,
	127,
	115,
	255,
	116,
	127,
	116,
	255,
	117,
	127,
	117,
	255,
	118,
	127,
	118,
	255,
	119,
	127,
	119,
	255,
	120,
	127,
	120,
	255,
	121,
	127,
	121,
	255,
	122,
	127,
	122,
	255,
	123,
	127,
	123,
	255,
	124,
	127,
	124,
	255,
	125,
	127,
	125,
	255,
	126,
	127,
	126,
	255,
	127,
	127,
	127,
	255,
	0,
	0,
	0,
	0
]);
//#endregion
//#region src/deserialize.ts
const textDecoder = new TextDecoder();
const BASE_LENGTH$1 = base.length;
const TONE_CURVE_EXTENSION_LENGTH = baseWithToneCurve.length - BASE_LENGTH$1;
const COMMENT_LENGTH_OFFSET = BASE_LENGTH$1;
const COMMENT_PAYLOAD_OFFSET = COMMENT_LENGTH_OFFSET + 4;
const CHUNK_TYPE_LENGTH = 4;
const TONE_CURVE_CHUNK_TYPE = 2;
/**
* Parse "flexible color picture control" binary
* @param buf NP3 binary
* @returns flexible color picture control options
* @example
* ```ts
* const buf = Deno.readFileSync("test.NP3");
* const options = deserialize(buf);
* console.log(options); // { name: "test", sharpning: 2, ... }
* ```
*/
function deserialize(buf) {
	return {
		name: readName(buf),
		sharpning: readSharpning(buf),
		midRangeSharpning: readMidRangeSharpning(buf),
		clarity: readClarity(buf),
		contrast: readContrast(buf),
		highlights: readHighlights(buf),
		shadows: readShadows(buf),
		whiteLevel: readWhiteLevel(buf),
		blackLevel: readBlackLevel(buf),
		saturation: readSaturation(buf),
		colorBlender: readColorBlender(buf),
		colorGrading: readColorGrading(buf),
		toneCurve: readToneCurve(buf),
		comment: readComment(buf)
	};
}
/** Get the name of the picture control */
function readName(buf) {
	return String.fromCharCode(...buf.slice(24, 43)).split("\0", 1)[0];
}
/** Get the sharpning of the picture control */
function readSharpning(buf) {
	return (buf[82] - 128) / 4;
}
/** Get the mid-range sharpning of the picture control */
function readMidRangeSharpning(buf) {
	return (buf[242] - 128) / 4;
}
/** Get the clarity of the picture control */
function readClarity(buf) {
	return (buf[92] - 128) / 4;
}
/** Get the contrast of the picture control */
function readContrast(buf) {
	if (hasToneCurve(buf)) return 0;
	return buf[272] - 128;
}
/** Get the highlights of the picture control */
function readHighlights(buf) {
	if (hasToneCurve(buf)) return 0;
	return buf[282] - 128;
}
/** Get the shadows of the picture control */
function readShadows(buf) {
	if (hasToneCurve(buf)) return 0;
	return buf[292] - 128;
}
/** Get the white level of the picture control */
function readWhiteLevel(buf) {
	if (hasToneCurve(buf)) return 0;
	return buf[302] - 128;
}
/** Get the black level of the picture control */
function readBlackLevel(buf) {
	if (hasToneCurve(buf)) return 0;
	return buf[312] - 128;
}
/** Get the saturation of the picture control */
function readSaturation(buf) {
	return buf[322] - 128;
}
/** Get the color blender of the picture control */
function readColorBlender(buf) {
	return {
		red: readColorBlenderValues(buf, 332),
		orange: readColorBlenderValues(buf, 335),
		yellow: readColorBlenderValues(buf, 338),
		green: readColorBlenderValues(buf, 341),
		cyan: readColorBlenderValues(buf, 344),
		blue: readColorBlenderValues(buf, 347),
		purple: readColorBlenderValues(buf, 350),
		magenta: readColorBlenderValues(buf, 353)
	};
}
function readColorBlenderValues(buf, offset) {
	return {
		hue: buf[offset] - 128,
		chroma: buf[offset + 1] - 128,
		brightness: buf[offset + 2] - 128
	};
}
/** Get the color grading of the picture control */
function readColorGrading(buf) {
	return {
		highlights: readColorGradingValues(buf, 368),
		midTone: readColorGradingValues(buf, 372),
		shadows: readColorGradingValues(buf, 376),
		blending: buf[384] - 128,
		balance: buf[386] - 128
	};
}
function readColorGradingValues(buf, offset) {
	return {
		hue: ((buf[offset] & 15) << 8) + buf[offset + 1],
		chroma: buf[offset + 2] - 128,
		brightness: buf[offset + 3] - 128
	};
}
/** Get the comment of the picture control */
function readComment(buf) {
	const chunk = readCommentChunk(buf);
	if (chunk === void 0) return void 0;
	const payload = buf.slice(COMMENT_PAYLOAD_OFFSET, COMMENT_PAYLOAD_OFFSET + chunk.payloadLength);
	const terminator = payload.indexOf(0);
	return decodeUtf8String(payload.slice(0, terminator === -1 ? payload.length : terminator));
}
/** Get the tone curve of the picture control */
function readToneCurve(buf) {
	const toneCurveStart = getToneCurveStart$1(buf);
	if (toneCurveStart === void 0) return void 0;
	return {
		raw: readToneCurveRaw(buf, toneCurveStart),
		points: readToneCurvePoints(buf, toneCurveStart)
	};
}
function readToneCurveRaw(buf, toneCurveStart) {
	const offsetDelta = toneCurveStart - BASE_LENGTH$1;
	const u16arr = readAsBigEndianU16(buf.slice(460 + offsetDelta, 460 + offsetDelta + 257 * 2));
	return Array.from(u16arr);
}
function readToneCurvePoints(buf, toneCurveStart) {
	const offsetDelta = toneCurveStart - BASE_LENGTH$1;
	const pointCount = buf[404 + offsetDelta];
	if (pointCount === 0) return [];
	const points = [];
	for (let i = 0; i < pointCount; i++) {
		const offset = 404 + offsetDelta + 1 + i * 2;
		points.push({
			x: buf[offset],
			y: buf[offset + 1]
		});
	}
	return points;
}
function hasCommentFlag(buf) {
	return buf[389] === 1 && buf[390] === 1;
}
function hasToneCurve(buf) {
	return getToneCurveStart$1(buf) !== void 0;
}
function readCommentChunk(buf) {
	if (!hasCommentFlag(buf) || buf.byteLength < COMMENT_PAYLOAD_OFFSET + CHUNK_TYPE_LENGTH) return;
	const payloadLength = readUint32BE(buf, COMMENT_LENGTH_OFFSET);
	if (payloadLength === 0 || payloadLength % 2 !== 0) return void 0;
	const payloadEnd = COMMENT_PAYLOAD_OFFSET + payloadLength;
	const nextChunkTypeOffset = payloadEnd;
	if (nextChunkTypeOffset + CHUNK_TYPE_LENGTH > buf.byteLength) return;
	const payload = buf.slice(COMMENT_PAYLOAD_OFFSET, payloadEnd);
	const terminator = payload.indexOf(0);
	if (terminator === -1) return void 0;
	if (!isZeroFilled(payload, terminator, payload.length - terminator)) return;
	return {
		payloadLength,
		nextChunkType: readUint32BE(buf, nextChunkTypeOffset)
	};
}
function getToneCurveStart$1(buf) {
	const commentChunk = readCommentChunk(buf);
	if (commentChunk !== void 0) {
		if (commentChunk.nextChunkType !== TONE_CURVE_CHUNK_TYPE) return void 0;
		const toneCurveStart = COMMENT_PAYLOAD_OFFSET + commentChunk.payloadLength + CHUNK_TYPE_LENGTH;
		return buf.byteLength >= toneCurveStart + TONE_CURVE_EXTENSION_LENGTH ? toneCurveStart : void 0;
	}
	if (buf.byteLength < BASE_LENGTH$1 + TONE_CURVE_EXTENSION_LENGTH) return;
	return buf[391] === 2 ? BASE_LENGTH$1 : void 0;
}
function isZeroFilled(buf, start, length) {
	for (let i = 0; i < length; i++) if (buf[start + i] !== 0) return false;
	return true;
}
function readUint32BE(buf, offset) {
	return new DataView(buf.buffer, buf.byteOffset, buf.byteLength).getUint32(offset, false);
}
function decodeUtf8String(buf) {
	return textDecoder.decode(buf);
}
function readAsBigEndianU16(buf) {
	const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
	const u16arr = new Uint16Array(buf.byteLength / 2);
	for (let i = 0; i < u16arr.length; i++) u16arr[i] = view.getUint16(i * 2, false);
	return u16arr;
}
//#endregion
//#region src/serialize.ts
const textEncoder = new TextEncoder();
const BASE_LENGTH = base.length;
const TONE_CURVE_EXTENSION = baseWithToneCurve.slice(BASE_LENGTH);
const MAX_COMMENT_CODE_UNITS = 256;
const TONE_CURVE_SENTINEL_OFFSETS = [
	272,
	282,
	292,
	302,
	312
];
/**
* Create "flexible color picture control" binary
* @param options
* @returns NP3 binary
* @example
* ```ts
* const buf = serialize({ name: "test", sharpning: 2 });
* // Deno
* Deno.writeFileSync("test.NP3", buf);
* // Node.js/Bun
* fs.writeFileSync("test.NP3", buf);
* // Browser
* URL.createObjectURL(new Blob([buf], { type: "application/octet-stream" }));
* ```
*/
function serialize({ name, comment, sharpning, midRangeSharpning, clarity, contrast, highlights, shadows, whiteLevel, blackLevel, saturation, colorBlender, colorGrading, toneCurve }) {
	let ret = new Uint8Array(base);
	writeName(ret, name);
	writeSharpning(ret, sharpning);
	writeMidRangeSharpning(ret, midRangeSharpning);
	writeClarity(ret, clarity);
	writeContrast(ret, contrast);
	writeHighlights(ret, highlights);
	writeShadows(ret, shadows);
	writeWhiteLevel(ret, whiteLevel);
	writeBlackLevel(ret, blackLevel);
	writeSaturation(ret, saturation);
	writeColorBlender(ret, colorBlender);
	writeColorGrading(ret, colorGrading);
	ret = writeComment(ret, comment, toneCurve ? 2 : 0);
	if (!toneCurve) return ret;
	ret = appendToneCurveExtension(ret);
	applyToneCurveHeader(ret, comment === void 0 || comment.length === 0);
	return writeToneCurve(ret, toneCurve);
}
/** Set the name of the picture control */
function writeName(buf, name) {
	if (name.length > 19) throw new Error("name must be less than 19 characters");
	for (let i = 0; i < name.length; i++) buf[24 + i] = name.charCodeAt(i);
}
/** Set the sharpning of the picture control */
function writeSharpning(buf, sharpning = 2) {
	buf[82] = 128 + clamp(sharpning, -3, 9) * 4;
}
/** Set the mid-range sharpning of the picture control */
function writeMidRangeSharpning(buf, midRangeSharpning = 1) {
	buf[242] = 128 + clamp(midRangeSharpning, -5, 5) * 4;
}
/** Set the clarity of the picture control */
function writeClarity(buf, clarity = .5) {
	buf[92] = 128 + clamp(clarity, -5, 5) * 4;
}
/** Set the contrast of the picture control */
function writeContrast(buf, contrast = 0) {
	buf[272] = 128 + clamp(contrast, -100, 100);
}
/** Set the highlights of the picture control */
function writeHighlights(buf, highlights = 0) {
	buf[282] = 128 + clamp(highlights, -100, 100);
}
/** Set the shadows of the picture control */
function writeShadows(buf, shadows = 0) {
	buf[292] = 128 + clamp(shadows, -100, 100);
}
/** Set the white level of the picture control */
function writeWhiteLevel(buf, whiteLevel = 0) {
	buf[302] = 128 + clamp(whiteLevel, -100, 100);
}
/** Set the black level of the picture control */
function writeBlackLevel(buf, blackLevel = 0) {
	buf[312] = 128 + clamp(blackLevel, -100, 100);
}
/** Set the saturation of the picture control */
function writeSaturation(buf, saturation = 0) {
	buf[322] = 128 + clamp(saturation, -100, 100);
}
/** Set the color blender of the picture control */
function writeColorBlender(buf, colorBlender = {}) {
	writeColorBlenderValues(buf, 332, colorBlender.red);
	writeColorBlenderValues(buf, 335, colorBlender.orange);
	writeColorBlenderValues(buf, 338, colorBlender.yellow);
	writeColorBlenderValues(buf, 341, colorBlender.green);
	writeColorBlenderValues(buf, 344, colorBlender.cyan);
	writeColorBlenderValues(buf, 347, colorBlender.blue);
	writeColorBlenderValues(buf, 350, colorBlender.purple);
	writeColorBlenderValues(buf, 353, colorBlender.magenta);
}
function writeColorBlenderValues(buf, offset, color = {}) {
	const { hue = 0, chroma = 0, brightness = 0 } = color;
	buf[offset] = 128 + clamp(hue, -100, 100);
	buf[offset + 1] = 128 + clamp(chroma, -100, 100);
	buf[offset + 2] = 128 + clamp(brightness, -100, 100);
}
/** Set the color grading of the picture control */
function writeColorGrading(buf, colorGrading = {}) {
	writeColorGradingValues(buf, 368, colorGrading.highlights);
	writeColorGradingValues(buf, 372, colorGrading.midTone);
	writeColorGradingValues(buf, 376, colorGrading.shadows);
	const { blending = 50, balance = 0 } = colorGrading;
	buf[384] = 128 + clamp(blending, -100, 100);
	buf[386] = 128 + clamp(balance, -100, 100);
}
function writeColorGradingValues(buf, offset, color = {}) {
	const { hue = 0, chroma = 0, brightness = 0 } = color;
	const normHue = roundDegree(hue);
	buf[offset] = 128 + (normHue >> 8);
	buf[offset + 1] = normHue & 255;
	buf[offset + 2] = 128 + clamp(chroma, -100, 100);
	buf[offset + 3] = 128 + clamp(brightness, -100, 100);
}
/** Set the comment of the picture control */
function writeComment(buf, comment = "", nextChunkType = 0) {
	if (comment.length === 0) return buf;
	const payload = encodeComment(comment);
	const ret = new Uint8Array(buf.byteLength + 4 + payload.byteLength + 4);
	ret.set(buf);
	ret[389] = 1;
	ret[390] = 1;
	new DataView(ret.buffer).setUint32(buf.byteLength, payload.byteLength, false);
	ret.set(payload, buf.byteLength + 4);
	new DataView(ret.buffer).setUint32(buf.byteLength + 4 + payload.byteLength, nextChunkType, false);
	return ret;
}
function writeToneCurve(buf, toneCurve = {
	raw: [],
	points: []
}) {
	const toneCurveStart = getToneCurveStart(buf);
	writeToneCurveRaw(buf, toneCurve.raw, toneCurveStart);
	writeToneCurvePoints(buf, toneCurve.points, toneCurveStart);
	return buf;
}
function writeToneCurveRaw(buf, raw, toneCurveStart) {
	const view = new DataView(buf.buffer);
	const offsetDelta = toneCurveStart - BASE_LENGTH;
	for (let i = 0; i < raw.length; i++) {
		const value = clamp(raw[i] ?? 0, 0, 32767);
		view.setUint16(460 + offsetDelta + i * 2, value, false);
	}
}
function writeToneCurvePoints(buf, points, toneCurveStart) {
	const pointCount = Math.min(points.length, 20);
	const offsetDelta = toneCurveStart - BASE_LENGTH;
	buf[404 + offsetDelta] = pointCount;
	for (let i = 0; i < pointCount; i++) {
		const point = points[i];
		const offset = 404 + offsetDelta + 1 + i * 2;
		buf[offset] = clamp(point.x, 0, 255);
		buf[offset + 1] = clamp(point.y, 0, 255);
	}
}
function appendToneCurveExtension(buf) {
	const ret = new Uint8Array(buf.byteLength + TONE_CURVE_EXTENSION.length);
	ret.set(buf);
	ret.set(TONE_CURVE_EXTENSION, buf.byteLength);
	return ret;
}
function applyToneCurveHeader(buf, hasNoComment) {
	for (const offset of TONE_CURVE_SENTINEL_OFFSETS) buf[offset] = 1;
	if (hasNoComment) buf[391] = 2;
}
function getToneCurveStart(buf) {
	const commentPayloadLength = readCommentPayloadLength(buf);
	return commentPayloadLength === void 0 ? BASE_LENGTH : BASE_LENGTH + 4 + commentPayloadLength + 4;
}
function readCommentPayloadLength(buf) {
	if (buf[389] !== 1 || buf[390] !== 1) return;
	if (buf.byteLength < BASE_LENGTH + 8) return void 0;
	const payloadLength = new DataView(buf.buffer, buf.byteOffset, buf.byteLength).getUint32(BASE_LENGTH, false);
	if (payloadLength === 0 || payloadLength % 2 !== 0) return void 0;
	return payloadLength;
}
function clamp(value, min, max) {
	return Math.min(max, Math.max(min, value));
}
function roundDegree(value) {
	return (value % 360 + 360) % 360;
}
function encodeComment(comment) {
	if (comment.includes("\0")) throw new Error("comment must not contain NUL characters");
	const encoded = textEncoder.encode(trimComment(comment));
	const ret = new Uint8Array(alignToEven(encoded.byteLength + 1));
	ret.set(encoded);
	return ret;
}
function trimComment(comment) {
	if (comment.length <= MAX_COMMENT_CODE_UNITS) return comment;
	let trimmed = comment.slice(0, MAX_COMMENT_CODE_UNITS);
	const lastCodeUnit = trimmed.charCodeAt(trimmed.length - 1);
	if (lastCodeUnit >= 55296 && lastCodeUnit <= 56319) trimmed = trimmed.slice(0, -1);
	return trimmed;
}
function alignToEven(value) {
	return value % 2 === 0 ? value : value + 1;
}
//#endregion
export { deserialize, serialize };
