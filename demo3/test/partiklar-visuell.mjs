import assert from 'node:assert/strict';
import * as T from 'three';

let seed = 19;
Math.random = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
const { Partiklar } = await import('../src/partiklar.js');

const skog = new Partiklar(new T.Scene());
skog.omgivning(8, 3, { f: ['#ff4a88', '#35d8b2', '#7aa8ff', '#ffd06a'], pol: '#fff8df' });
const levande = skog.l.filter(p => p.evig);
assert.equal(levande.length, 30, 'normal world should receive 30 ambient particles');
assert.equal(levande.filter(p => p.k === 2).length, 7, 'foliage layer should contain seven leaves');
assert.equal(levande.filter(p => p.k === 1).length, 6, 'sparkle layer should contain six glints');
const farger = new Set(levande.filter(p => p.k !== 1).map(p => p.c.map(v => Math.round(v * 255)).join(',')));
assert.ok(farger.size >= 3, 'ambient particles should use the level palette');

const sno = new Partiklar(new T.Scene());
sno.omgivning(8, 3, { f: ['#ffffff', '#c4e2ff'], pol: '#ffffff', snö: 1 });
const snoflingor = sno.l.filter(p => p.evig);
assert.equal(snoflingor.length, 42, 'snow worlds should receive 42 flakes');
assert.ok(snoflingor.every(p => p.k === 0), 'snow should use soft flake particles');

const tom = new Partiklar(new T.Scene());
tom.omgivning(8, 3, { f: ['#fff'], tom: true });
assert.equal(tom.l.filter(p => p.evig).length, 0, 'empty themes should stay particle-free');
console.log('ambient visual quality: palette, leaves, glints, snow and empty themes passed');
