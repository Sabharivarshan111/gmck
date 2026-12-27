import { gardenRenderer } from './gardenRenderer';
import { QUESTION_BANK_DATA } from '@data/questionBankData';
import { curriculum } from './curriculum';
import { html as microbe } from './microbeWars';

const font = microbe.slice(microbe.indexOf('<!-- Copyright'), microbe.indexOf('    * {')) + '</style>';

export const buildArcade = () => String.raw`<!doctype html>
<html lang="en">
  <meta charset="utf-8" /><meta
    name="viewport"
    content="width=device-width, initial-scale=1"
  /><title>Orbit Arcade</title
  ><link
    rel="icon"
    href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='16' fill='%23166b59'/%3E%3Cpath fill='white' d='M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z'/%3E%3C/svg%3E"
  />
  ${font}
  <style>
    * {
      box-sizing: border-box;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    body {
      margin: 0;
      color: #fafaff;
      background: #080b19;
      font:
        900 16px OrbitRound,
        sans-serif;
    }
    main {
      margin: auto;
      max-width: 470px;
      padding: 14px 16px 22px;
      position: relative;
    }
    button {
      font: inherit;
      border: 0;
      color: inherit;
      background: #222940;
      border-radius: 16px;
      cursor: pointer;
      touch-action: manipulation;
      transition: transform 0.1s;
      padding: 0;
    }
    button:active {
      transform: scale(0.95);
    }
    button:disabled {
      opacity: 0.45;
    }
    h1,
    h2,
    p {
      margin: 0;
    }
    h1 {
      font-size: 34px;
      letter-spacing: -1.4px;
    }
    h2 {
      font-size: 23px;
      letter-spacing: -0.7px;
    }
    small,
    .eyebrow {
      font-size: 11px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: var(--pop);
    }
    p {
      color: #bdc6e2;
      line-height: 1.4;
      font-size: 14px;
    }
    header,
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    header {
      margin: 0 0 16px;
    }
    header button {
      height: 44px;
      width: 44px;
      font-size: 26px;
    }
    .grid {
      display: grid;
      gap: 12px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .tile {
      position: relative;
      overflow: hidden;
      border-radius: 22px;
      text-align: left;
      box-shadow: inset 0 0 0 1px #ffffff1a;
      background: linear-gradient(150deg, var(--a), var(--b));
      padding: 14px;
    }
    .tile svg {
      display: block;
      width: 100%;
      height: 97px;
      filter: drop-shadow(0 6px 6px #0003);
    }
    .tile b {
      display: block;
      font-size: clamp(17px, 5vw, 22px);
      letter-spacing: -0.6px;
    }
    .tile span {
      font-size: 12px;
      color: #ffffffce;
    }
    .tile:first-child {
      grid-column: 1/-1;
      height: 168px;
      padding: 18px;
      background: linear-gradient(110deg, #311b6e 27%, #b44995 75%, #ff8268);
    }
    .tile:first-child svg {
      position: absolute;
      width: 52%;
      height: 100%;
      right: -1%;
      top: 0;
    }
    .tile:first-child b {
      font-size: clamp(23px, 7.3vw, 32px);
      margin: 6px 0 12px;
    }
    .tile:first-child span {
      background: #fff;
      color: #321850;
      padding: 7px 17px;
      border-radius: 24px;
      font-size: 15px;
    }
    .tile:last-child {
      grid-column: 1/-1;
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .tile:last-child svg {
      width: 26%;
      height: 70px;
    }
    .hud {
      background: #151b30;
      border-radius: 18px;
      padding: 14px 16px;
      margin: 12px 0;
      color: var(--pop);
      font-size: 15px;
    }
    .panel {
      background: linear-gradient(155deg, var(--a), var(--b));
      border-radius: 24px;
      padding: 16px;
      text-align: center;
      overflow: hidden;
      margin: 14px 0;
    }
    .panel > svg {
      height: 155px;
      max-width: 100%;
    }
    .cta {
      background: var(--pop);
      color: #11192d;
      border-radius: 17px;
      width: 100%;
      min-height: 54px;
      margin-top: 14px;
      font-size: 18px;
    }
    .card {
      background: #191f36;
      padding: 16px;
      border-radius: 18px;
      text-align: center;
    }
    .center {
      text-align: center;
    }
    .hint {
      margin: 12px auto;
      text-align: center;
      max-width: 340px;
      min-height: 40px;
    }
    canvas {
      width: 100%;
      border-radius: 22px;
      display: block;
      touch-action: none;
    }
    .controls {
      display: flex;
      gap: 12px;
    }
    .controls button {
      flex: 1;
      font-size: 26px;
      height: 56px;
      margin-top: 12px;
    }
    .mini {
      padding: 10px 16px;
      min-height: 44px;
    }
    #overlay {
      position: fixed;
      inset: 0;
      background: #050716df;
      display: grid;
      place-items: center;
      z-index: 5;
      padding: 20px;
    }
    #overlay section {
      width: min(100%, 350px);
      padding: 24px;
      background: #191f36;
      border-radius: 26px;
      text-align: center;
    }
    #overlay h1 {
      margin: 8px 0;
    }
    #overlay svg {
      width: 160px;
    }
    .net,
    .words {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
    }
    .net {
      width: min(100%, 48dvh);
      margin: auto;
    }
    .net button {
      aspect-ratio: 1;
      background: #1b233d;
      border-radius: 14px;
    }
    .net svg {
      display: block;
      width: 100%;
    }
    .on {
      background: #173744 !important;
      box-shadow: inset 0 0 0 1px #65ffdb59;
    }
    .words button {
      font-size: clamp(11px, 3.25vw, 15px);
      letter-spacing: -0.3px;
      height: 66px;
      border-radius: 12px;
    }
    .selected {
      background: var(--pop);
      color: #10152b;
    }
    .group {
      grid-column: 1/-1;
      color: #10152b;
      background: var(--pop);
      border-radius: 12px;
      padding: 10px 0;
      height: 66px;
      font-size: clamp(10px, 3.1vw, 14px);
    }
    .bag {
      padding: 10px;
      background: #232941;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-size: 24px;
    }
    .bag svg {
      width: 54px;
    }
    .bed {
      position: relative;
      overflow: hidden;
      padding: 0 9px 10px;
      background: linear-gradient(#40345f, #212641);
      border: 2px solid #554871;
    }
    .bed svg {
      display: block;
      width: 100%;
      height: 105px;
    }
    .bar {
      height: 7px;
      background: #0d1327;
      border-radius: 8px;
      overflow: hidden;
      margin: 8px 0 0;
    }
    .bar div {
      height: 100%;
      background: var(--pop);
    }
    .tools {
      display: flex;
      gap: 6px;
      margin-top: 14px;
    }
    .tools button {
      flex: 1;
      padding: 12px 0;
      font-size: 14px;
    }
    iframe {
      width: 100%;
      height: calc(100dvh - 75px);
      border: 0;
      display: block;
    }
    @media (max-height: 730px) {
      header {
        margin-bottom: 6px;
      }
      .hud {
        margin: 6px 0;
        padding: 10px;
      }
      .bed svg {
        height: 80px;
      }
      .words button,
      .group {
        height: 55px;
      }
      .panel > svg {
        height: 105px;
      }
      .hint {
        margin: 6px auto;
      }
      canvas {
        max-height: 60dvh;
      }
    }
    @media (max-height: 680px) {
      .net {
        width: min(100%, 40dvh);
      }
      .bed svg {
        height: 72px;
      }
      .tools button {
        min-height: 44px;
      }
    }
    :root {
      color-scheme: dark;
    }
    body {
      background:
        radial-gradient(ellipse at top, #141c38, transparent 70vh), #080b19;
    }
    main {
      padding-bottom: max(18px, env(safe-area-inset-bottom));
    }
    header button {
      display: grid;
      place-items: center;
      flex: none;
    }
    .back:before {
      content: "";
      width: 10px;
      height: 10px;
      transform: translateX(2px) rotate(45deg);
      border: solid white;
      border-width: 0 0 3px 3px;
    }
    .pause:before {
      content: "";
      height: 16px;
      width: 6px;
      border-inline: 4px solid white;
    }
    .banner {
      background: linear-gradient(108deg, var(--b), var(--a));
      border-radius: 24px;
      display: flex;
      align-items: center;
      padding: 14px 16px;
      gap: 8px;
      min-height: 120px;
      margin-bottom: 22px;
    }
    .banner > div {
      flex: 1;
    }
    .banner svg {
      width: 38%;
    }
    .banner h2 {
      margin: 4px 0;
      line-height: 1.1;
    }
    .banner p {
      color: white;
      font-size: 13px;
    }
    .choose {
      display: grid;
      gap: 10px;
      margin-top: 12px;
    }
    .choice,
    .stageRow {
      display: flex;
      text-align: left;
      gap: 14px;
      align-items: center;
      width: 100%;
      padding: 13px;
      background: #19223b;
      border: 1px solid #ffffff0b;
    }
    .choice > div,
    .stageRow > div {
      flex: 1;
      min-width: 0;
    }
    .choice strong {
      display: block;
      color: var(--pop);
      font-size: 17px;
      width: 42px;
      text-align: center;
      line-height: 42px;
      border-radius: 13px;
      background: #0f1730;
    }
    .choice:after,
    .stageRow:after {
      content: "";
      width: 8px;
      height: 8px;
      border-right: 2px solid #8894b7;
      border-top: 2px solid #8894b7;
      transform: rotate(45deg);
      margin-right: 5px;
    }
    .choice p,
    .stageRow p {
      margin-top: 2px;
      font-size: 12px;
      color: #bfc9e6;
    }
    .stageRow {
      padding: 8px 12px;
      gap: 10px;
      background: linear-gradient(110deg, var(--wash), #171f39 75%);
    }
    .stageRow svg {
      width: 23%;
      max-width: 78px;
    }
    .stageRow b {
      font-size: 18px;
      display: block;
    }
    .stageRow small {
      letter-spacing: 1px;
      color: var(--glow);
    }
    #overlay {
      overflow: auto;
    }
    #overlay section {
      max-height: 95dvh;
      overflow: auto;
    }
    #overlay .questionTitle {
      font-size: 19px;
      line-height: 1.25;
      margin: 9px 0 16px;
    }
    .answers {
      display: grid;
      gap: 8px;
    }
    .answers button {
      padding: 12px;
      min-height: 46px;
      background: #303e60;
    }
    #explain {
      margin-top: 14px;
    }
    .fact {
      font-size: 18px;
      line-height: 1.35;
    }
    #matches {
      display: grid;
      gap: 9px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    #matches button {
      padding: 8px 5px;
      min-height: 62px;
      overflow-wrap: anywhere;
      line-height: 1.15;
      font-size: 15px;
    }
    #matches .found {
      opacity: 1;
      color: #66e4c5;
      background: #17373e;
    }
    #matches .wrong {
      background: #913858;
      opacity: 1;
    }
    #matches button:disabled:not(.found) {
      opacity: 0.85;
    }
    #pairing {
      min-height: 133px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 8px;
    }
    #pairing span {
      color: var(--pop);
      font-size: 12px;
      letter-spacing: 1px;
    }
    #circuitPrompt {
      font-size: 15px;
      text-align: center;
      margin-bottom: 10px;
    }
    #circuitPrompt small {
      display: block;
      margin-bottom: 3px;
    }
    #reviewList {
      text-align: left;
      display: grid;
      gap: 12px;
      margin-top: 16px;
    }
    #reviewList p {
      color: #d3dbf6;
      margin-top: 6px;
    }
    #reviewList b {
      color: var(--pop);
    }
    @media (max-width: 355px) {
      .tile {
        padding: 11px;
      }
      .tile span {
        font-size: 11px;
      }
      .banner h2 {
        font-size: 20px;
      }
      .stageRow b {
        font-size: 16px;
      }
      .choice {
        gap: 8px;
      }
    }
    @media (max-height: 695px) {
      .banner {
        min-height: 80px;
        margin-bottom: 12px;
      }
      .banner svg {
        height: 75px;
      }
      #overlay svg {
        height: 85px;
      }
      #overlay h1 {
        font-size: 26px;
      }
      #overlay section {
        padding: 18px;
      }
      .stageRow svg {
        height: 48px;
      }
    }
    #overlay .bossArt svg {
      height: 80px;
    }
    #overlay section > .bossArt + h2 {
      margin-bottom: 7px;
    }
    .choose .choice p {
      overflow-wrap: anywhere;
    }
    .banner h2 {
      overflow-wrap: anywhere;
    }

    #run {
      display: grid;
      gap: 10px;
      max-width: min(100%, 52dvh);
      margin: auto;
    }
    .dash,
    #supply,
    #wheel {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 9px;
    }
    #hearts {
      font: 700 18px Arial;
      color: #ff6482;
      letter-spacing: 2px;
    }
    #runscore {
      color: #ffcf80;
    }
    #delivery,
    #runscore {
      font-size: 15px;
    }
    .street {
      position: relative;
    }
    #run canvas {
      width: 100%;
      height: auto;
      max-height: none;
      aspect-ratio: 3/4;
      border: 1px solid #53608b;
    }
    #toast {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      top: 9%;
      white-space: nowrap;
      background: #0a132bea;
      border-radius: 30px;
      padding: 8px 16px;
      font-size: 15px;
    }
    #supply {
      background: #103336;
      color: #7affcd;
      padding: 9px 15px;
      border-radius: 14px;
    }
    #objective {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    #objective:before {
      content: "";
      width: 11px;
      height: 6px;
      display: block;
      border-left: 3px solid;
      border-bottom: 3px solid;
      transform: rotate(-45deg) translateY(-2px);
    }
    #wheel button {
      flex: 1;
      height: 58px;
      display: grid;
      place-content: center;
      background: #283453;
      border-bottom: 4px solid #162039;
    }
    #wheel button i {
      width: 15px;
      height: 15px;
      transform: rotate(45deg);
      border-left: 4px solid;
      border-bottom: 4px solid;
    }
    #wheel button:last-child i {
      transform: rotate(225deg);
    }
    #wheel #siren {
      background: #206691;
      border-color: #16476d;
      color: white;
    }
    #wheel #siren:disabled {
      opacity: 0.72;
    }
    #siren span {
      font-size: 12px;
      color: #adf5ff;
    }
    #run [hidden] {
      display: none;
    }
    #mission p {
      text-align: center;
      font-size: 13px;
    }
    #mission .cta {
      margin: 0 0 8px;
    }
    #run:has(.casefile) .street {
      display: none;
    }
    .casefile {
      border: 1px solid #314462;
      background: #172641;
      border-radius: 19px;
      padding: 20px;
    }
    .casefile small {
      color: #7affcd;
    }
    .casefile h2 {
      margin: 10px 0;
      overflow-wrap: anywhere;
    }
    #mission .casefile p {
      font-size: 17px;
      text-align: left;
      color: #eef3ff;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }
    #mission .casefile .cta {
      margin: 20px 0 0;
    }
    @media (max-height: 760px) {
      #run {
        max-width: min(100%, 48dvh);
        gap: 7px;
      }
      #wheel button {
        height: 48px;
      }
    }
    #overlay .answers button,
    .fact,
    #clue,
    .questionTitle,
    #review,
    #explain {
      overflow-wrap: anywhere;
    }
    .sourceTopics {
      background: #141e36;
      border-radius: 16px;
      padding: 15px;
    }
    .sourceTopics summary {
      cursor: pointer;
      color: #d4e3ff;
    }
    .sourceTopics p {
      padding: 12px 0;
      border-top: 1px solid #ffffff25;
      margin-top: 8px;
      overflow-wrap: anywhere;
    }
    #mission .casefile .source {
      font-size: 14px;
      margin-top: 15px;
      color: #b2c2df;
    }
    #mission .closingArt {
      margin: -10px 0 12px;
      display: grid;
      place-items: center;
      background: radial-gradient(ellipse, #503d75, transparent 70%);
    }
    #mission .closingArt svg {
      width: min(55%, 165px);
      height: clamp(70px, 14dvh, 150px);
    }
    #mission .casefile .source {
      font-size: 16px;
      color: #d9e9ff;
    }
    #mission .casefile h2 {
      color: #7affcd;
    }
    #run:has(.casefile) {
      max-width: 100%;
    }
    @media (max-height: 640px) {
      #run:not(:has(.casefile)) {
        max-width: min(100%, 44dvh);
      }
      #delivery,
      #runscore,
      #supply {
        font-size: 13px;
      }
      #hearts {
        font-size: 15px;
      }
    }
    .rig {
      display: block;
      object-fit: contain;
      width: 100%;
      height: 98px;
      filter: drop-shadow(0 8px 7px #08042155);
    }
    .tile:first-child .rig {
      position: absolute;
      right: 0;
      top: 0;
      width: 52%;
      height: 100%;
    }
    .banner > .rig {
      width: 38%;
      height: 93px;
    }
    #overlay .rig,
    .casefile .rig {
      height: min(18dvh, 156px);
    }
    .world3d {
      height: calc(100dvh - 85px);
      border-radius: 20px;
      background: #180b21;
    }
    .tile span {
      letter-spacing: -0.15px;
    }
    main:has(#garden) {
      background: #fff5db;
      min-height: 100dvh;
      color: #543728;
      padding: 8px 12px 16px;
    }
    main:has(#garden) header {
      margin: 0 auto 6px;
      height: 46px;
    }
    main:has(#garden) header h2 {
      color: #4d342b;
    }
    main:has(#garden) .back {
      background-color: #207763;
    }
    main:has(#garden) #overlay {
      color: white;
    }
    #garden {
      margin: auto;
      width: min(100%, max(286px, calc((100dvh - 318px) * 0.86)));
      font-size: 15px;
      color: #543728;
    }
    #meadow {
      position: relative;
      overflow: hidden;
      border-radius: 22px;
      box-shadow: 0 4px 0 #e2c38c;
      background: #a8d862;
    }
    #meadow canvas {
      width: 100%;
      height: auto;
      display: block;
      border-radius: 0;
      aspect-ratio: 680/789;
      max-height: none;
    }
    #meadow:not(.simple) .bed {
      position: absolute;
      width: 23%;
      height: 15%;
      transform: translate(-50%, -50%);
      background: transparent;
      border: none;
      box-shadow: none;
      padding: 0;
    }
    #meadow .wet:after {
      content: "💧";
      font-size: 21px;
      position: absolute;
      right: 5%;
      bottom: 8%;
    }
    #meadow.simple {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      padding: 16px;
      gap: 6px;
      text-align: center;
    }
    .simple p {
      grid-column: 1/-1;
      font-size: 28px;
    }
    .simple .bed {
      position: relative;
      background: #a16b44;
      font-size: 30px;
      height: 72px;
    }
    .order {
      padding: 8px 14px 11px;
      background: white;
      border-radius: 18px;
      margin-bottom: 8px;
      line-height: 1.25;
      box-shadow: 0 3px #eeddb8;
    }
    .orderHead {
      display: flex;
      justify-content: space-between;
      color: #237465;
      font-size: 14px;
      margin-bottom: 4px;
    }
    #tips {
      font-size: 14px;
      line-height: 1.26;
      text-align: center;
      min-height: 48px;
      display: grid;
      align-items: center;
      padding: 7px 0 3px;
    }
    .seeds {
      display: grid;
      grid-template-columns: 0.88fr 1fr 1.27fr;
      gap: 5px;
    }
    #garden .seeds button {
      font-size: clamp(12px, 3.25vw, 14px);
      background: white;
      color: #65452e;
      border: 2px solid #efd7aa;
      min-height: 46px;
      padding: 4px 0;
      border-radius: 14px;
    }
    #garden .seeds b {
      color: #138261;
    }
    #garden .seeds [aria-pressed="true"] {
      border-color: #198364;
      background: #e5f8ce;
    }
    #deliver {
      margin: 8px 0 0;
      width: 100%;
      background: #16795c;
      color: white;
      box-shadow: 0 4px #0e5843;
      min-height: 46px;
    }
    #deliver:disabled {
      background: #eedcb6;
      box-shadow: 0 3px #ddc59d;
      color: #664a32;
      opacity: 1;
    }
    #garden ~ * {
      color: white;
    }
    .foodNote {
      margin-top: 8px;
      color: #ffdc92;
      font-size: 14px;
    }
    .grid .farmTile {
      grid-column: 1/-1;
      display: flex;
      align-items: center;
      gap: 18px;
      background: linear-gradient(118deg, #207462, #69b963);
      padding: 6px 14px;
    }
    .farmTile .rig {
      width: 33%;
      height: 100px;
      object-fit: cover;
      border-radius: 16px;
    }
    #meadow .pet {
      position: absolute;
      width: 19%;
      height: 19%;
      transform: translate(-50%, -50%);
      padding: 0;
      background: none;
      box-shadow: none;
    }
    main:has(#garden) #daylight {
      background: #ffe39a;
      color: #634420;
      font-size: 26px;
    }
    main:has(#garden) #overlay {
      background: #40251985;
      padding: 12px;
    }
    main:has(#garden) #overlay section {
      background: #fff8e5;
      color: #503525;
      box-shadow: 0 6px #d59a65;
      border: 3px solid white;
      max-height: 91dvh;
    }
    main:has(#garden) #overlay :is(small, p, h2) {
      color: #52392a;
    }
    main:has(#garden) #overlay .answers button {
      background: #ffebbc;
      color: #553b26;
      opacity: 1;
    }
    main:has(#garden) #overlay .answers button[style] {
      color: white;
    }
    main:has(#garden) #overlay .foodNote {
      color: #25664b;
      font-size: 14px;
      padding: 10px 12px;
      background: #e3f1c7;
      border-radius: 13px;
    }
    main:has(#garden) #overlay .cta {
      background: #16795c;
      color: white;
    }
    .stageRow img.rig {
      width: 70px;
      border-radius: 12px;
    }
    @media (min-height: 745px) {
      #garden .seeds button {
        min-height: 54px;
        font-size: 14px;
      }
      #garden .seeds b {
        display: inline-block;
        border-radius: 40px;
        background: #e5efcd;
        padding: 2px 5px;
      }
      #garden .order {
        padding: 14px 16px;
        font-size: 17px;
        margin-bottom: 12px;
      }
      #garden .orderHead {
        font-size: 15px;
        margin-bottom: 6px;
      }
      #tips {
        min-height: 55px;
        font-size: 15px;
      }
      #deliver {
        margin-top: 12px;
        min-height: 52px;
        font-size: 17px;
      }
    }
    main:has(#village) {
      padding: 0;
      max-width: 620px;
    }
    #village {
      height: 100dvh;
      min-height: 360px;
      overflow: hidden;
      position: relative;
      background: #61cbc5;
      color: #493426;
      font-size: 15px;
      isolation: isolate;
    }
    #village canvas {
      display: block;
      width: 100%;
      height: 100%;
      max-height: none;
      border-radius: 0;
      touch-action: manipulation;
    }
    #village button {
      color: #493426;
      background: #fff8df;
      border-radius: 18px;
      padding: 10px;
      box-shadow: 0 3px 0 #54351a38;
      line-height: 1.2;
    }
    #village button:active {
      filter: brightness(0.94);
    }
    #village button:disabled {
      opacity: 0.56;
    }
    #village svg {
      width: 23px;
      height: 23px;
      display: block;
      margin: auto;
      color: #296754;
    }
    #vtop,
    #vbar {
      position: absolute;
      left: 10px;
      right: 10px;
      display: flex;
      align-items: center;
      gap: 7px;
      z-index: 3;
    }
    #vtop {
      top: 12px;
    }
    #village #vday {
      margin-right: auto;
      text-align: left;
      padding: 9px 14px;
      font-size: 14px;
    }
    #vday span {
      display: block;
      font-size: 11px;
      margin-top: 3px;
      color: #52754b;
    }
    #vmoney i {
      font-style: normal;
      color: #e49a11;
    }
    #village #vgoal {
      position: absolute;
      top: 77px;
      left: 12px;
      font-size: 13px;
      background: #1a6a58;
      color: white;
      z-index: 2;
      padding: 10px 15px;
    }
    #village #vbar {
      background: #fff8df;
      box-shadow: 0 4px 0 #60452440;
      border-radius: 24px;
      bottom: max(12px, env(safe-area-inset-bottom));
      padding: 6px;
      gap: 0;
    }
    #village #vbar button {
      flex: 1;
      font-size: 12px;
      padding: 7px 2px;
      box-shadow: none;
    }
    #vbar span {
      display: block;
      margin-top: 5px;
    }
    #village #vbar svg {
      width: 26px;
      height: 26px;
    }
    #village #vbar button:nth-child(2) {
      background: #ffda80;
    }
    #village #vbar button:nth-child(4) svg {
      color: #b7603d;
    }
    #village #vbar button:last-child svg {
      color: #9464a4;
    }
    #village #vbar button.ok,
    #village button.ok {
      background: #177759;
      color: white;
      font-size: 15px;
      padding: 14px;
    }
    #village button.vname {
      position: absolute;
      padding: 4px 10px;
      font-size: 12px;
      transform: translate(-50%, -75%);
      box-shadow: 0 2px 0 #45221428;
      background: #fff9e9f2;
    }
    #village .vname:after {
      content: "";
      position: absolute;
      left: 45%;
      bottom: -4px;
      border-top: 5px solid #fff9e9;
      border-left: 4px solid transparent;
      border-right: 4px solid transparent;
    }
    #village [hidden],
    #village.planning #vgoal {
      display: none;
    }
    #vtoast {
      position: absolute;
      z-index: 10;
      bottom: 105px;
      left: 50%;
      transform: translateX(-50%);
      width: max-content;
      max-width: 88%;
      background: #2f3326e8;
      color: white;
      padding: 12px 18px;
      border-radius: 18px;
      pointer-events: none;
      font-size: 14px;
      text-align: center;
      line-height: 1.3;
    }
    #vtoast:empty {
      display: none;
    }
    #vmodal {
      position: absolute;
      inset: 0;
      background: #32271856;
      display: grid;
      align-items: end;
      z-index: 5;
    }
    #vmodal section {
      border-radius: 29px 29px 0 0;
      background: #fff8e6;
      padding: 18px 18px 26px;
      max-height: 83%;
      display: flex;
      flex-direction: column;
    }
    #vheading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    #vheading h2 {
      font-size: 23px;
      color: #493426;
    }
    #village #vheading button {
      font-size: 23px;
      background: #ffe7af;
      min-width: 44px;
    }
    #vbody {
      overflow: auto;
      display: grid;
      gap: 10px;
      padding: 4px 1px 8px;
      overscroll-behavior: contain;
    }
    #vbody p,
    #vbody small {
      font-size: 15px;
      color: #6a523b;
      text-align: left;
      line-height: 1.45;
      letter-spacing: 0;
    }
    #vbody small {
      display: block;
      font-size: 13px;
      margin-top: 4px;
      text-transform: none;
    }
    #village #vbody button {
      text-align: left;
      background: #ffebbb;
      padding: 13px 15px;
      min-height: 48px;
      box-shadow: 0 2px #ead29c;
    }
    #village #vbody button.ok {
      background: #167763;
    }
    #village #vbody .vfish {
      font-size: 28px;
      text-align: center;
      background: #bde8dc;
      border-radius: 18px;
      padding: 18px;
    }
    @media (max-width: 355px) {
      #village #vday {
        font-size: 12px;
        padding: 8px;
      }
      #vtop {
        gap: 4px;
      }
      #village #vtop button {
        padding: 8px;
      }
    }
    #village .chart svg {
      width: 100%;
      height: min(31dvh, 240px);
      background: #f4e3be;
      border-radius: 16px;
    }
    #village canvas {
      touch-action: none;
      -webkit-touch-callout: none;
    }
    .vpad {
      position: absolute;
      pointer-events: none;
      width: 100px;
      height: 100px;
      transform: translate(-50%, -50%);
      border: 3px solid #fff9dca8;
      background: #12554e55;
      border-radius: 50%;
      display: grid;
      place-items: center;
      z-index: 4;
    }
    .vpad i {
      display: block;
      width: 41px;
      height: 41px;
      border: 3px solid white;
      border-radius: 50%;
      background: #20886a;
      box-shadow: 0 2px 6px #12554e8c;
    }
    #village #vtop button,
    #village #vgoal,
    #village #vbar > button {
      min-width: 44px;
      min-height: 44px;
    }
    #village button.vname:before {
      content: "";
      position: absolute;
      inset: -11px -3px;
    }
    #village #vbody {
      overscroll-behavior: contain;
      touch-action: pan-y;
      min-height: 0;
      padding-bottom: max(8px, env(safe-area-inset-bottom));
    }
    #village #vmodal section {
      max-height: 87dvh;
      display: flex;
    }
    #village #vtop {
      top: max(10px, env(safe-area-inset-top));
    }
    #village #vgoal {
      top: calc(max(10px, env(safe-area-inset-top)) + 62px);
      max-width: calc(100% - 24px);
    }
    #village #vnudge {
      position: absolute;
      bottom: calc(100% + 8px);
      display: flex;
      gap: 5px;
      background: #fff8df;
      border-radius: 18px;
      padding: 5px;
      left: 50%;
      transform: translateX(-50%);
      box-shadow: 0 3px #35241436;
    }
    #village #vnudge[hidden] {
      display: none;
    }
    #village #vnudge button {
      background: #ffe3a2;
      color: #493426;
      font-size: 24px;
      width: 52px;
      height: 46px;
    }
    #village #vtoast {
      bottom: calc(100px + env(safe-area-inset-bottom));
    }
    #village #vbar {
      bottom: max(12px, env(safe-area-inset-bottom));
    }
    @media (max-height: 480px) and (orientation: landscape) {
      main:has(#village) {
        max-width: none;
      }
      #village {
        min-height: 0;
      }
      #village #vtop {
        right: 88px;
        left: max(10px, env(safe-area-inset-left));
      }
      #village:not(.planning) #vbar {
        flex-direction: column;
        right: max(8px, env(safe-area-inset-right));
        left: auto;
        top: 6px;
        bottom: 6px;
        width: 74px;
        gap: 2px;
      }
      #village:not(.planning) #vbar button {
        width: 100%;
        padding: 3px;
        font-size: 11px;
      }
      #village #vbar svg {
        height: 20px;
      }
      #village #vtoast {
        bottom: 10px;
        max-width: 65%;
      }
      #village.planning #vbar {
        width: 240px;
        left: auto;
      }
      #village.planning #vtoast {
        left: 10px;
        transform: none;
        max-width: 43%;
      }
      #village #vmodal section {
        width: min(450px, 75%);
        margin: auto;
        max-height: 96dvh;
        padding: 10px 14px;
        border-radius: 20px;
      }
    }
    #village #vstars {
      position: absolute;
      right: 12px;
      top: calc(max(10px, env(safe-area-inset-top)) + 62px);
      min-height: 44px;
      font-size: 15px;
      background: #ffdd78;
      color: #663c23;
      z-index: 2;
      padding: 8px 12px;
    }
    #village #vgoal {
      max-width: calc(100% - 112px);
    }
    #village.planning #vstars {
      display: none;
    }
    #village #vbody .trailMeta {
      color: #21684f;
      font-size: 14px;
    }
    #village #vbody .trailResult,
    #village #vbody .trailRoute {
      background: #ffe2c9;
      color: #693831;
      border-radius: 16px;
      padding: 12px;
    }
    #village #vbody .trailResult.success,
    #village #vbody .trailRoute {
      background: #d3edd6;
      color: #22594a;
    }
    #village .trace {
      padding: 10px 14px;
      background: #124338;
      color: #cef5dd;
      border-radius: 18px;
      font-size: 14px;
    }
    #village .trace svg {
      width: 100%;
      height: auto;
      margin-top: 8px;
    }
    #village .trailCrops {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }
    #village #vbody .trailCrops button {
      text-align: center;
      font-size: clamp(12px, 3.6vw, 16px);
      padding: 10px 2px;
    }
    #village #vbody .trailCrops svg {
      width: 100%;
      height: 66px;
      margin-bottom: 6px;
    }
    @media (max-height: 480px) and (orientation: landscape) {
      #village #vstars {
        right: 90px;
      }
    }
    #village #vsettings {
      background: #fff7d9;
    }
    #village #vtop {
      gap: 5px;
    }
    #village #vday {
      min-width: 0;
      white-space: nowrap;
      padding-inline: 10px;
    }
    #village #vday b,
    #village #vday span {
      display: block;
      text-overflow: ellipsis;
      overflow: hidden;
    }
    #village #vmoney {
      font-size: 14px;
      padding-inline: 9px;
      white-space: nowrap;
    }
    #village #vinvite {
      position: absolute;
      bottom: calc(104px + env(safe-area-inset-bottom));
      left: 50%;
      transform: translateX(-50%);
      background: #fff6d9;
      border-radius: 25px;
      display: flex;
      box-shadow: 0 3px 8px #32291539;
      padding: 4px;
      gap: 3px;
    }
    #village #vinvite button {
      height: 44px;
      min-width: 44px;
      box-shadow: none;
      font-size: 22px;
    }
    #village #vinvite button:first-child {
      color: white;
      background: #166b59;
      font-size: 15px;
      white-space: nowrap;
      padding-inline: 22px;
      border-radius: 22px;
    }
    #village #vinvite button:first-child:before {
      content: "▶";
      font-size: 12px;
      margin-right: 9px;
    }
    #village.learning :is(#vtop, #vstars, #vnudge, .vname, #vtoast, .vpad) {
      display: none;
    }
    #village.learning #vgoal:not(.spotlight) {
      display: none;
    }
    #village.learning #vgoal.spotlight {
      top: calc(130px + env(safe-area-inset-top));
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
      max-width: none;
    }
    #village.learning #vbar button[inert] {
      opacity: 0.48;
      pointer-events: none;
    }
    #village.learning .spotlight {
      outline: 4px solid #ffd353;
      outline-offset: 2px;
      box-shadow: 0 0 0 8px #fffcde99;
    }
    #coach {
      position: absolute;
      top: max(10px, env(safe-area-inset-top));
      left: 12px;
      right: 12px;
      background: #fff9e8;
      box-shadow: 0 4px #42302328;
      border-radius: 22px;
      padding: 4px 14px 13px;
      z-index: 3;
    }
    #coach div {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    #coach strong {
      color: #136450;
      font-size: 15px;
    }
    #village #coach button {
      color: #794632;
      font-size: 14px;
      padding: 0 6px;
      box-shadow: none;
      height: 44px;
      min-width: 46px;
    }
    #coach p {
      color: #493426;
      font-size: 15px;
      line-height: 1.3;
      margin: 9px 0 0;
      text-align: left;
    }
    #coach progress {
      display: block;
      width: 100%;
      height: 6px;
      appearance: none;
      accent-color: #1c8969;
      border: 0;
      border-radius: 6px;
      overflow: hidden;
    }
    #coach progress::-webkit-progress-bar {
      background: #f5e1ad;
    }
    #coach progress::-webkit-progress-value {
      background: #199372;
      border-radius: 6px;
    }
    #village #coachMark {
      position: absolute;
      width: 56px;
      height: 56px;
      font-size: 35px;
      display: grid;
      place-items: center;
      background: #166b59;
      color: white;
      z-index: 2;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow:
        0 0 0 5px #ffda72,
        0 0 0 11px #fff6b858;
      transform: translate(-50%, -50%);
      padding: 0;
    }
    #village #coachMark[hidden] {
      display: none;
    }
    #village #coachMark svg {
      width: 29px;
      height: 29px;
      color: white;
    }
    #village #vbody button[aria-pressed="true"] {
      background: #c8ebcd;
    }
    @media (max-width: 355px) {
      #village #vday {
        padding-inline: 6px;
        font-size: 12px;
      }
      #village #vtop {
        gap: 3px;
        left: 6px;
        right: 6px;
      }
      #village #vday span {
        font-size: 10px;
      }
      #village #vmoney {
        padding-inline: 6px;
      }
      #coach p {
        font-size: 14px;
      }
    }
    @media (max-height: 480px) and (orientation: landscape) {
      #village #vinvite {
        bottom: 14px;
      }
      #village.learning #coach {
        right: 96px;
        max-width: 480px;
      }
      #village.learning #vgoal.spotlight {
        top: auto;
        bottom: 16px;
      }
      #village.learning #coach p {
        margin-top: 3px;
        font-size: 14px;
      }
    }
    #village #vbody button.ok small {
      color: #f1fff3;
    }
    #village #vbody button[aria-pressed="true"] {
      color: #164c39;
    }
    #village #vinvite button:first-child:before {
      content: "";
      display: inline-block;
      border-left: 10px solid currentColor;
      border-top: 6px solid transparent;
      border-bottom: 6px solid transparent;
      vertical-align: middle;
    }
    #village.learning #vbar button.spotlight {
      background: #166b59;
      color: white;
    }
    #village.learning #vbar .spotlight svg {
      color: white;
    }
    #village.learning #vmodal section {
      padding-bottom: max(18px, env(safe-area-inset-bottom));
    }
    #village #coachMark svg {
      fill: white;
    }
    header .learnLink,
    .learnButtons button {
      width: auto;
      padding: 0 15px;
      font-size: 15px;
      color: #e0d6ff;
      background: #302651;
      min-height: 44px;
    }
    .learnButtons {
      display: flex;
      gap: 7px;
      margin: 12px 0;
    }
    .learnButtons button {
      flex: auto;
      background: var(--pop);
      color: #10182d;
      padding: 6px;
    }
    .learnIntro {
      margin: 0 0 14px;
    }
    #lessons {
      display: grid;
      gap: 9px;
    }
    #lessons button {
      display: grid;
      grid-template-columns: 74px 1fr 15px;
      gap: 11px;
      text-align: left;
      padding: 7px 10px 7px 7px;
      align-items: center;
      background: #171d33;
    }
    #lessons span {
      border-radius: 13px;
      background: linear-gradient(140deg, var(--a), var(--b));
      display: grid;
      place-items: center;
      height: 68px;
    }
    #lessons span > * {
      display: block;
      width: 100%;
      height: 64px;
      object-fit: contain;
    }
    #lessons b {
      font-size: 25px;
      color: var(--pop);
    }
    #lessons p {
      font-size: 13px;
      line-height: 1.25;
      margin-top: 3px;
    }
    .learnRail {
      display: flex;
      gap: 5px;
      margin: 15px 0;
    }
    .learnRail i {
      flex: 1;
      background: #282f48;
      height: 5px;
      border-radius: 4px;
    }
    .learnRail .lit {
      background: var(--pop);
    }
    .coach,
    .learnWin,
    .learnField {
      background: radial-gradient(ellipse at top right, var(--a), var(--b));
      padding: 18px;
      border-radius: 21px;
    }
    .coach h2,
    .learnWin h2 {
      margin: 5px 0;
    }
    .coach p,
    .learnWin p {
      font-size: 16px;
      color: white;
    }
    .demo {
      margin: 14px 0;
    }
    .pairs,
    .drivePad,
    .units {
      display: grid;
      gap: 10px;
      grid-template-columns: 1fr 1fr;
    }
    .pairs button,
    .drivePad button,
    .units button {
      min-width: 0;
      min-height: 66px;
      padding: 9px 3px;
      overflow-wrap: anywhere;
      box-shadow: inset 0 -4px #ffffff0d;
    }
    .pairs svg {
      display: block;
      height: clamp(60px, 12dvh, 108px);
      margin: 0 auto 6px;
      width: 100%;
    }
    .pairs .hit,
    .pairs .miss {
      opacity: 1;
      background: #134441;
      color: #89ffe2;
      box-shadow: inset 0 0 0 2px currentColor;
    }
    .pairs .miss {
      background: #491c33;
      color: #ffadbd;
    }
    #lesson .go,
    #lesson .again,
    #lesson .library {
      background: var(--pop);
      color: #10152c;
      min-height: 50px;
      width: 100%;
      margin-top: 12px;
      padding: 8px;
    }
    #lesson .again,
    #lesson .library {
      background: #222940;
      color: white;
    }
    #lesson .library {
      background: transparent;
      color: var(--pop);
    }
    .reply {
      line-height: 1.4;
      color: #ffb6c6;
    }
    .reply.good {
      color: #92ffe0;
    }
    .learnWin {
      text-align: center;
      padding: 24px;
    }
    .learnWin :is(svg, img) {
      display: block;
      width: 100%;
      height: clamp(100px, 25dvh, 200px);
      object-fit: contain;
      margin-bottom: 14px;
    }
    .wire {
      display: flex;
      align-items: center;
      padding: 45px 12px;
      background: #0f253a;
      border-radius: 18px;
      gap: 5px;
    }
    .wire > * {
      flex: 1;
      aspect-ratio: 1;
      position: relative;
      border-radius: 18px;
      background: #1d3950;
    }
    .wire i:before,
    .wire .turn:before {
      content: "";
      position: absolute;
      top: 45%;
      left: 0;
      width: 100%;
      height: 10%;
      background: #70889d;
      transition: transform 0.22s;
    }
    .wire i:after {
      content: "";
      position: absolute;
      inset: 29%;
      border-radius: 100%;
      background: #102232;
      border: 7px solid #70889d;
    }
    .wire button {
      background: #ff92b8;
      opacity: 1;
    }
    .wire svg {
      width: 50%;
    }
    .wire .turn {
      background: #305877;
    }
    .wire .turn:before {
      transform: rotate(90deg);
    }
    .wire.joined .turn:before {
      transform: rotate(180deg);
    }
    .wire i:first-child:before,
    .wire.joined > *:before {
      background: #76ffde;
      box-shadow: 0 0 18px #76ffde;
    }
    .wire i:first-child:after,
    .wire.joined i:after {
      border-color: #76ffde;
    }
    .learnRoad {
      width: 100%;
      height: clamp(156px, 34dvh, 300px);
      border-radius: 18px;
      background:
        linear-gradient(#863ebd55, transparent 60%),
        linear-gradient(
          90deg,
          #fe63ba 1%,
          #191b39 1% 33%,
          #5a6080 33% 34%,
          #191b39 34% 66%,
          #5a6080 66% 67%,
          #191b39 67% 99%,
          #fe63ba 99%
        );
      position: relative;
    }
    .learnRoad img,
    .learnRoad b {
      position: absolute;
      transform: translateX(-50%);
      bottom: 6%;
      height: 48%;
    }
    .learnRoad b {
      top: 10%;
      width: 44px;
      height: 44px;
      border-radius: 13px;
      display: grid;
      place-items: center;
      color: #092e3e;
      font-size: 30px;
      background: #77ffdb;
      box-shadow: 0 0 20px #77ffdb66;
    }
    .learnRoad .decoy {
      background: #ffc860;
    }
    .learnRoad .car {
      left: 50%;
      height: 38%;
      background: #fe618e;
      border: 5px solid #e34676;
      box-shadow: inset 0 -7px #ffad99;
    }
    .drivePad,
    .units {
      grid-template-columns: 1fr 1.25fr 1fr;
      margin-top: 12px;
    }
    .units {
      grid-template-columns: 1.3fr 1fr 1fr;
      font-size: 14px;
    }
    .drivePad button {
      font-size: 26px;
    }
    .drivePad button:nth-child(2) {
      font-size: 15px;
      color: #78ffe0;
    }
    .timing {
      height: 46px;
      border-radius: 13px;
      background: linear-gradient(
        90deg,
        #303653 31%,
        #21ab79 31% 69%,
        #303653 69%
      );
      position: relative;
      overflow: hidden;
    }
    .timing i {
      position: absolute;
      inset: 0 auto 0 0;
      width: 7px;
      background: white;
      animation: lockPulse 1.7s ease-in-out infinite alternate;
    }
    @keyframes lockPulse {
      to {
        left: calc(100% - 7px);
      }
    }
    .learnField {
      position: relative;
      padding: 0;
      overflow: hidden;
    }
    .learnField > svg {
      width: 100%;
      display: block;
    }
    .learnField button {
      position: absolute;
      left: 40%;
      top: 38%;
      width: 20%;
      aspect-ratio: 1;
      background: #226678;
      border: 2px dashed #8bf5e5;
      border-radius: 50%;
      font-size: 28px;
      opacity: 1;
    }
    .learnField button svg {
      width: 100%;
      display: block;
    }
    .learnField.battle circle {
      animation: attack 2s alternate infinite;
    }
    .learnField.frozen circle {
      animation-play-state: paused;
      fill: #98edff;
    }
    @keyframes attack {
      to {
        transform: translateX(77px);
      }
    }
    @media (max-width: 355px) {
      .coach {
        padding: 14px;
      }
      .coach h2,
      main:has(#lesson) header h2 {
        font-size: 20px;
      }
      .units {
        font-size: 12px;
        gap: 5px;
      }
      .pairs button {
        font-size: 14px;
      }
    }
  </style>
  <main></main>
  <script>
    ${gardenRenderer}
    const root = document.querySelector("main"),
      $ = (s) => document.querySelector(s),
      all = (s) => [...document.querySelectorAll(s)];
    const games = [
      ["Pulse Run", "Dodge traffic", "#ffce74", "#722da2", "#271656"],
      ["Night Shift", "Match charts", "#ffc686", "#4e408c", "#241e51"],
      ["Synapse", "Connect neurons", "#5dffcf", "#12676d", "#092a48"],
      ["Blood Bank", "Match red cells", "#ffadba", "#aa345f", "#501941"],
      ["Med Links", "Link clues to terms", "#dfc0ff", "#6a42bc", "#331c6d"],
      ["Microbe Wars", "5 maps · 5 bosses", "#80f6ce", "#115767", "#142050"],
    ];
    const hosted3D =
      !location.hostname.endsWith(".invalid") &&
      location.protocol.startsWith("http") &&
      location.pathname.indexOf("/3d/") === -1 &&
      window.self === window.top;
    if (hosted3D)
      games.push(
        ["Vessel Dive", "Pilot a microcraft", "#94fff2", "#aa3352", "#251933"],
        ["Plasma Guard", "Protect red cells", "#c5ff6d", "#4c448b", "#1a2344"],
      );
    games[8] = [
      "Clover Clinic",
      "Village & garden",
      "#92ffd8",
      "#31876d",
      "#184f45",
    ];
    let game = -1,
      score = 0,
      paused = false,
      ended = false,
      frame = 0,
      press,
      ac,
      active = false;
    const records = Array(6).fill(0);
    try {
      records.forEach(
        (_, i) =>
          (records[i] = Number(localStorage.getItem("orbit-v1-" + i)) || 0),
      );
    } catch {}
    const pick = (n) => Math.floor(Math.random() * n);
    function shuffle(a) {
      for (let i = a.length - 1; i > 0; i--) {
        let j = pick(i + 1);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
    function tone(hz) {
      if (!ac) return;
      let o = ac.createOscillator(),
        g = ac.createGain();
      o.frequency.value = hz;
      o.connect(g);
      g.connect(ac.destination);
      g.gain.value = 0.055;
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.19);
      o.start();
      o.stop(ac.currentTime + 0.2);
    }
    document.addEventListener(
      "pointerdown",
      () => {
        if (!ac && window.AudioContext) ac = new AudioContext();
      },
      { once: true },
    );
    function svg(s, v = "0 0 160 120") {
      return '<svg aria-hidden="true" viewBox="' + v + '">' + s + "</svg>";
    }
    function rect(x, y, w, h, r, f) {
      return (
        '<rect x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        h +
        '" rx="' +
        r +
        '" fill="' +
        f +
        '"/>'
      );
    }
    function dot(x, y, r, f) {
      return (
        '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>'
      );
    }
    function face(skin, hair) {
      return (
        dot(80, 49, 32, hair) +
        dot(80, 53, 27, skin) +
        rect(54, 23, 52, 17, 8, hair) +
        dot(62, 37, 10, hair) +
        dot(70, 54, 3, "#33263c") +
        dot(90, 54, 3, "#33263c") +
        dot(64, 62, 4, "#ff9985") +
        dot(96, 62, 4, "#ff9985") +
        '<path d="M76 62 Q80 67 84 62" fill="none" stroke="#622d49" stroke-width="2"/>'
      );
    }
    function bag() {
      return (
        rect(49, 10, 62, 12, 6, "#ffadd0") +
        rect(36, 17, 88, 91, 18, "#ffe1e4") +
        rect(42, 36, 76, 66, 12, "#f2335a") +
        rect(50, 43, 60, 43, 8, "white") +
        rect(75, 49, 10, 30, 2, "#ff325d") +
        rect(65, 59, 30, 10, 2, "#ff325d") +
        rect(72, 106, 16, 12, 3, "#ffb3ce")
      );
    }
    function art(i) {
      let stars = Array.from({ length: 16 }, (_, j) =>
        dot((j * 47) % 158, 10 + ((j * 29) % 100), (j % 3) + 1, "#ffffff45"),
      ).join("");
      let s = "";
      if (i === 8)
        return '<img alt="" class="rig" src="data:image/webp;base64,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">';
      if (i === 0) return '<img class="rig" alt="" src="' + rigArt + '">';
      if (i === 6 || i === 7)
        return (
          '<img class="rig" alt="" src="3d/' +
          (i === 6 ? "dive" : "guard") +
          '.webp">'
        );
      if (i === 1)
        s =
          dot(122, 27, 20, "#ffe399") +
          dot(130, 20, 18, "#514287") +
          rect(43, 74, 74, 42, 16, "#56d3d3") +
          face("#ffc199", "#372446") +
          rect(54, 9, 52, 23, 6, "#fff") +
          rect(77, 12, 6, 17, 2, "#ff5777") +
          rect(71, 18, 18, 5, 2, "#ff5777") +
          rect(88, 83, 16, 21, 3, "white") +
          rect(90, 87, 12, 6, 2, "#ffad62");
      if (i === 2)
        s =
          '<path d="M8 87 L49 60 L31 22 M49 60 L107 34 L143 69 M107 34 L98 98 L49 60" stroke="#64ffd4" stroke-width="5" fill="none"/>' +
          [
            [8, 87],
            [49, 60],
            [31, 22],
            [107, 34],
            [143, 69],
            [98, 98],
          ]
            .map(
              ([x, y]) =>
                dot(x, y, 17, "#80ffe943") +
                dot(x, y, 10, "#70ffd6") +
                dot(x, y, 5, "white"),
            )
            .join("");
      if (i === 3) s = '<g transform="rotate(12 80 60)">' + bag() + "</g>";
      if (i === 4)
        s = [0, 1, 2, 3]
          .map(
            (j) =>
              '<g transform="rotate(-12 80 60)">' +
              rect(
                32 + (j % 2) * 51,
                11 + Math.floor(j / 2) * 51,
                45,
                45,
                10,
                ["#ffc56a", "#fff0ff", "#ab94ff", "#78fadb"][j],
              ) +
              dot(
                54 + (j % 2) * 51,
                33 + Math.floor(j / 2) * 51,
                9,
                "#533189",
              ) +
              "</g>",
          )
          .join("");
      if (i === 5)
        s =
          Array.from({ length: 10 }, (_, j) =>
            dot(
              80 + 46 * Math.cos(j * 0.628),
              60 + 46 * Math.sin(j * 0.628),
              10,
              "#98d83a",
            ),
          ).join("") +
          dot(80, 60, 45, "#bdea59") +
          dot(65, 57, 12, "white") +
          dot(95, 57, 12, "white") +
          dot(68, 58, 7, "#253955") +
          dot(92, 58, 7, "#253955") +
          '<path d="M51 41L77 50M83 50L109 41" stroke="#203249" stroke-width="7"/>';
      return svg(stars + s);
    }
    const rigArt =
      "data:image/webp;base64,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";
    const rigSprite = new Image();
    rigSprite.src =
      "data:image/webp;base64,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";
    const lowMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bank = ${JSON.stringify(QUESTION_BANK_DATA).replace(/</g, "\\u003c")};
    const { clues, extension, foundations, anatomy: EXTRA_ANATOMY } = ${JSON.stringify(curriculum).replace(/</g, "\\u003c")};
    const years = ["First year", "Second year", "Third year", "Final year"];
    let year,
      subject,
      subjectKey,
      chapter,
      deck = [],
      focusDeck = [],
      stageIndex,
      chapterIndex,
      level,
      levels = [],
      chapters = [],
      cards = [],
      isBoss = false,
      attempt = new Set();
    let stats = { answers: {}, wins: {} };
    try {
      const data = JSON.parse(localStorage.getItem("orbit-concepts-2"));
      if (data?.answers && data?.wins) stats = data;
    } catch {}
    // Each case earns XP once per game. Replays, review and practice have no payout.
    function gameXP() {
      return Object.entries(stats.earned || {}).reduce(
        (sum, [key, value]) => sum + (key.startsWith(game + "/") ? value : 0),
        0,
      );
    }
    function save() {
      try {
        localStorage.setItem("orbit-concepts-2", JSON.stringify(stats));
      } catch {}
    }
    function recordAnswer(card, ok) {
      if (!card) return;
      stats.answers[card.id] = ok ? 1 : -1;
      if (ok) attempt.add(card.id);
      else attempt.delete(card.id);
      save();
    }
    function esc(s) {
      return String(s)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    }
    function title(s) {
      return s === s.toUpperCase()
        ? s.toLowerCase().replace(/(^|\s)\w/g, (m) => m.toUpperCase())
        : s;
    }
    function clean(s) {
      return s
        .replace(/^\d+\.\s*/, "")
        .replace(/\[Pg.*/i, "")
        .replace(/\s*\*+.*/, "")
        .replace(
          /\s*\((?:Pg|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Page|\d\d\d\d)[ .:-]?.*/i,
          "",
        )
        .replace(/\s+/g, " ")
        .trim();
    }
    function readChapters(node) {
      const parts = [];
      function read(n, group) {
        for (let s of n.questions || []) {
          let text = clean(s);
          if (text)
            group.items.push({
              text,
              kind: n.name === "Essay" ? "Essay" : "Short note",
            });
        }
        for (let v of Object.values(n.subtopics || n))
          if (v && typeof v === "object" && !Array.isArray(v)) read(v, group);
      }
      function visit(n, paper = "") {
        if (/^Paper/i.test(n.name)) {
          for (let v of Object.values(n.subtopics || {})) visit(v, n.name);
          return;
        }
        const group = { name: title(n.name), items: [], paper };
        read(n, group);
        if (group.items.length) parts.push(group);
      }
      for (let v of Object.values(node.subtopics)) visit(v);
      return parts;
    }
    // A title alone is never an answer key. Only authored cases enter a round.
    function makeCards(group, ci) {
      const specific =
        ci === 0
          ? subjectKey === "anatomy"
            ? EXTRA_ANATOMY
            : subjectKey === "microbiology"
              ? foundations
              : null
          : null;
      const source = group.items;
      const out = [];
      function add(index, fields, id) {
        let [q, a, why, ...alternatives] = fields;
        const { text, kind } = source[index];
        out.push({
          id: subjectKey + "/" + ci + "/" + id,
          q,
          a,
          why,
          kind,
          source: text,
          alternatives,
          authored: true,
        });
      }
      if (specific)
        source.forEach(({ text }, i) => {
          if (specific[text]) add(i, specific[text], "item" + i);
        });
      else {
        const prompts = [clues[subjectKey][ci], ...extension[subjectKey][ci]];
        prompts.forEach(([index, q, a, why, text], j) => {
          if (source[index]?.text === text)
            add(index, [q, a, why], "concept" + j);
        });
      }
      return out;
    }
    function subjects(y) {
      return Object.entries(Object.values(bank)[y].subtopics);
    }
    function prefix(ci) {
      return game + "/" + subjectKey + "/" + ci + "/";
    }
    function won(ci) {
      return !!stats.wins[prefix(ci) + "boss"];
    }
    function pickChapter() {
      pane("Choose a chapter", years[year] + " · " + subject, pickSubject);
      chapters.forEach((c, i) => {
        const available = makeCards(c, i);
        const done = available.filter(
          (card) => stats.answers[card.id] === 1,
        ).length;
        choice(
          ("0" + (i + 1)).slice(-2),
          c.name,
          (c.paper ? c.paper + " · " : "") +
            (game === 0 || game >= 6
              ? available.length + " cases"
              : done + "/" + available.length + " recalled") +
            (won(i) ? " · Cleared" : ""),
          () => selectChapter(i),
        );
      });
    }
    function selectChapter(i) {
      chapterIndex = i;
      chapter = chapters[i].name;
      cards = makeCards(chapters[i], i);
      levels = [];
      // Evenly distribute the chapter so a long round never leaves a single case.
      const ordered = cards
        .slice()
        .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "Essay" ? 1 : -1));
      const count = Math.max(2, Math.ceil(cards.length / 5));
      for (let j = 0; j < count; j++) {
        const pool = ordered.slice(
          Math.floor((j * ordered.length) / count),
          Math.floor(((j + 1) * ordered.length) / count),
        );
        const label =
          game === 8
            ? "Garden day"
            : game >= 6
              ? "Mission"
              : game === 0
                ? "Route"
                : pool.every((c) => c.kind === "Essay")
                  ? "Essay round"
                  : pool.every((c) => c.kind === "Short note")
                    ? "Short note round"
                    : "Mixed round";
        levels.push({ name: label + " " + (j + 1), pool });
      }
      campaign();
    }
    function campaign() {
      pane(chapter, subject + " · Chapter " + (chapterIndex + 1), pickChapter);
      const key = prefix(chapterIndex);
      if (game === 8)
        $(".choose").insertAdjacentHTML(
          "beforebegin",
          '<p class="hint">Plant, water and harvest for the clinic. Two deliveries bring Maple to your garden.</p>',
        );
      else if (game >= 6)
        $(".choose").insertAdjacentHTML(
          "beforebegin",
          '<p class="hint">Finish the flight, then solve the chapter cases. Both games share a 40 MB Godot download and need WebGL 2.</p>',
        );
      let complete = levels.filter((l, j) => stats.wins[key + j]).length;
      $(".choose").insertAdjacentHTML(
        "beforebegin",
        '<p class="row" style="margin-bottom:10px"><span>Journey · ' +
          gameXP() +
          " XP</span><span>" +
          complete +
          " / " +
          levels.length +
          " levels</span></p>",
      );
      levels.forEach((l, j) =>
        choice(
          stats.wins[key + j] ? "✓" : String(j + 1),
          l.name,
          l.pool.length +
            " cases · " +
            l.pool.length * 10 +
            " XP on first clear" +
            (game === 5 ? " · " + stages[(chapterIndex + j) % 5][0] : ""),
          () => begin(j),
        ),
      );
      const i = chapterIndex % 5,
        [place, bossName, trait, col, wash] = stages[i],
        name = game === 8 ? "Harvest Festival" : bossName;
      let boss = document.createElement("button");
      boss.className = "stageRow";
      boss.style.cssText = "--glow:" + col + ";--wash:" + wash;
      boss.disabled = complete !== levels.length;
      boss.innerHTML =
        (game === 8 ? art(8) : bossBadge(i)) +
        "<div><small>" +
        (game === 8 ? "Festival · " : "Chapter boss · ") +
        (won(chapterIndex) ? "Cleared" : boss.disabled ? "Locked" : "Ready") +
        "</small><b>" +
        name +
        "</b><p>" +
        (boss.disabled
          ? "Clear all levels to unlock the finale"
          : game === 5
            ? trait + " · Chapter review"
            : game === 8
              ? "Chapter review"
              : game >= 6
                ? "High speed · Extended route"
                : game === 0
                  ? "Emergency convoy · Double traffic"
                  : "Mixed recall · No hints") +
        "</p></div>";
      boss.onclick = () => begin(levels.length);
      $(".choose").prepend(boss);
      if (won(chapterIndex) && chapters[chapterIndex + 1])
        choice("→", "Next chapter", chapters[chapterIndex + 1].name, () =>
          selectChapter(chapterIndex + 1),
        );
      let missed = cards.filter((c) => stats.answers[c.id] === -1);
      if (missed.length && game !== 0)
        choice("↻", "Retry missed prompts", missed.length + " to review", () =>
          begin(-1),
        );
      const source = document.createElement("details");
      source.className = "sourceTopics";
      source.innerHTML =
        "<summary>Original study topics (" +
        chapters[chapterIndex].items.length +
        ")</summary>" +
        chapters[chapterIndex].items
          .map((d) => "<p><b>" + d.kind + "</b> · " + esc(d.text) + "</p>")
          .join("");
      $(".choose").append(source);
    }
    function begin(j) {
      level = j;
      isBoss = j === levels.length;
      stageIndex = (chapterIndex + (isBoss ? 0 : Math.max(j, 0))) % 5;
      openGame(game);
    }
    function prepare() {
      if (game === 8 && level === -2) {
        focusDeck = [];
        return;
      }
      attempt = new Set();
      let selected =
        level < 0
          ? cards.filter((c) => stats.answers[c.id] === -1).slice(0, 5)
          : isBoss
            ? levels.map((l) => shuffle(l.pool.slice())[0])
            : levels[level].pool;
      if (isBoss) {
        const featured = cards.find((c) => c.authored);
        if (featured)
          selected[levels.findIndex((l) => l.pool.includes(featured))] =
            featured;
        for (let c of shuffle(cards.slice()))
          if (selected.length < 5 && !selected.includes(c)) selected.push(c);
      }
      if (!selected.length) selected = cards.slice(0, 5);
      focusDeck = shuffle(selected.slice());
      const others = shuffle(cards.filter((c) => !selected.includes(c)));
      deck = focusDeck.concat(others);
      if (new Set(deck.map((d) => d.a.toLowerCase())).size < 8)
        for (let i = 0; i < chapters.length && deck.length < 24; i++)
          if (i !== chapterIndex) deck.push(...makeCards(chapters[i], i));
    }
    function distractors(card, count) {
      if (card.alternatives?.length >= count)
        return shuffle(card.alternatives.slice())
          .slice(0, count)
          .map((a) => ({ a }));
      const used = new Set([card.a.toLowerCase()]);
      return shuffle(deck.filter((d) => d.a.length <= 40))
        .sort((a, b) => Number(cards.includes(b)) - Number(cards.includes(a)))
        .filter((d) => {
          let key = d.a.toLowerCase();
          if (used.has(key)) return false;
          used.add(key);
          return true;
        })
        .slice(0, count);
    }
    function resolveLevel() {
      active = false;
      paused = false;
      $("#overlay")?.remove();
      let review = isBoss
        ? shuffle(focusDeck.slice())
        : focusDeck.filter((d) => !attempt.has(d.id));
      const limit = isBoss ? Math.max(3, Math.ceil(review.length * 0.4)) : 3;
      let strikes = 0,
        step = 0;
      function next() {
        if (step === review.length) {
          reward();
          return;
        }
        let item = review[step];
        quiz(
          item,
          (isBoss ? "Boss shield" : "Recall") +
            " · " +
            (step + 1) +
            " / " +
            review.length +
            " · " +
            (limit - strikes) +
            " tries",
          (ok) => {
            if (ok) step++;
            else strikes++;
            if (strikes >= limit) {
              overlay(
                "Try again",
                limit + " misses. Review the prompts and take another run.",
                "Return to levels",
                campaign,
              );
              return;
            }
            next();
          },
        );
      }
      next();
    }
    function reward() {
      let key = prefix(chapterIndex) + (isBoss ? "boss" : level);
      const earned = (stats.earned ??= {});
      const before = gameXP();
      if (level >= 0) {
        stats.wins[key] = true;
        if (isBoss) earned[key] = 50;
        else for (const c of focusDeck) earned[game + "/case/" + c.id] = 10;
      }
      const gained = gameXP() - before;
      save();
      const next = levels.findIndex(
        (l, j) => !stats.wins[prefix(chapterIndex) + j],
      );
      let canAdvance = isBoss && chapterIndex + 1 < chapters.length;
      overlay(
        isBoss
          ? game === 8
            ? "Festival complete"
            : "Boss defeated"
          : level < 0
            ? "Review complete"
            : "Level clear",
        esc(chapter) +
          "<br>+" +
          gained +
          " XP · " +
          gameXP() +
          " XP total<br>" +
          (game >= 6
            ? score + " pts"
            : game === 0
              ? score +
                " pts · " +
                focusDeck.length +
                (focusDeck.length === 1 ? " rescue" : " rescues")
              : focusDeck.length + " prompts recalled"),
        canAdvance
          ? "Next chapter"
          : isBoss || level < 0
            ? "Chapter map"
            : next < 0
              ? game === 8
                ? "Harvest Festival"
                : "Face the boss"
              : "Next level",
        () =>
          canAdvance
            ? selectChapter(chapterIndex + 1)
            : isBoss || level < 0
              ? campaign()
              : begin(next < 0 ? levels.length : next),
      );
    }
    function configure(i) {
      stop();
      game = i;
      root.style.cssText = theme(i);
      year = null;
      subject = null;
      chapter = null;
      pickYear();
    }
    function pane(heading, subtitle, back) {
      stop();
      root.innerHTML =
        '<header><button class="back" aria-label="Back"></button><h2>' +
        games[game][0] +
        '</h2><div style="width:44px"></div></header><div class="banner"><div><small>MBBS · Orbit</small><h2>' +
        heading +
        "</h2><p>" +
        subtitle +
        "</p></div>" +
        art(game) +
        '</div><section class="choose"></section>';
      $(".back").onclick = back;
    }
    function choice(icon, name, sub, action) {
      const el = document.createElement("button");
      el.className = "choice";
      el.innerHTML =
        "<strong>" +
        icon +
        "</strong><div>" +
        esc(name) +
        "<p>" +
        esc(sub) +
        "</p></div>";
      el.onclick = action;
      $(".choose").append(el);
    }
    function pickYear() {
      pane("Choose your year", "Build a run around your syllabus.", home);
      $(".choose").insertAdjacentHTML(
        "beforebegin",
        '<div class="learnButtons"><button onclick="lesson(game,false)">▶　' +
          (game === 8 ? "Garden tutorial" : "Play tutorial") +
          "</button>" +
          (game === 8
            ? '<button onclick="village(&quot;practice&quot;)">Bay tutorial</button>'
            : "") +
          "</div>",
      );
      if (game === 8)
        choice(
          "⌂",
          "Clover Bay",
          "Build your home and explore the village",
          village,
        );
      if (game === 8)
        choice(
          "♡",
          "Free garden",
          "Grow food and feed friends at your own pace",
          () => begin(-2),
        );
      years.forEach((name, i) =>
        choice("0" + (i + 1), name, subjects(i).length + " subjects", () => {
          year = i;
          pickSubject();
        }),
      );
    }

    function pickSubject() {
      pane("Choose a subject", years[year], pickYear);
      subjects(year).forEach(([key, node], i) =>
        choice(
          ("0" + (i + 1)).slice(-2),
          node.name,
          readChapters(node).length + " chapters",
          () => {
            subject = node.name;
            subjectKey = key;
            chapters = readChapters(node);
            pickChapter();
          },
        ),
      );
    }
    const stages = [
      ["Heart Run", "Crimson Dash", "Sprints", "#ff939d", "#642442"],
      ["Airway Bend", "Mist Warden", "Resists ice", "#8adfff", "#1b4d74"],
      ["Gut Loop", "Spore Queen", "Calls reinforcements", "#ceff74", "#385737"],
      ["Renal Rapids", "Shell King", "Armoured", "#ffcb79", "#643c2f"],
      ["Neural Rift", "Phantom Core", "Phases out", "#e3a1ff", "#4d2976"],
    ];
    function bossBadge(i) {
      const color = stages[i][3];
      let s = dot(80, 62, 54, color + "24");
      for (let j = 0; j < 6 + i; j++)
        s +=
          '<g transform="rotate(' +
          (j * 360) / (6 + i) +
          ' 80 61)">' +
          rect(75, 10, 10, 36, 5, color) +
          dot(80, 14, 6 + i, color) +
          "</g>";
      s +=
        dot(80, 62, 42, color) +
        dot(80, 66, 35, stages[i][4]) +
        dot(65, 62, 10, "white") +
        dot(95, 62, 10, "white") +
        dot(68, 64, 6, "#11132f") +
        dot(92, 64, 6, "#11132f") +
        '<path d="M48 46L78 57M82 57L112 46M69 85Q80 74 91 85" stroke="' +
        color +
        '" stroke-width="6" fill="none" stroke-linecap="round"/>';
      return svg(s);
    }
    window.addEventListener("message", (e) => {
      if (game !== 5 || !$("iframe") || e.source !== $("iframe").contentWindow)
        return;
      let d = e.data;
      if (d?.type === "stageMenu") campaign();
      if (d?.type === "stageClear" && d.stageIndex === stageIndex && !ended) {
        ended = true;
        resolveLevel();
      }
      if (d?.type === "answer")
        recordAnswer(
          focusDeck.find((c) => c.id === d.id),
          d.ok === true,
        );
    });
    function quiz(card, title, then) {
      const options = shuffle([card, ...distractors(card, 2)]);
      root.insertAdjacentHTML(
        "beforeend",
        '<div id="overlay"><section>' +
          (isBoss && game === 8
            ? "<h2>Harvest Festival</h2>"
            : isBoss
              ? '<div class="bossArt">' +
                bossBadge(stageIndex) +
                "</div><h2>" +
                stages[stageIndex][1] +
                "</h2>"
              : "") +
          "<small>" +
          title +
          '</small><h2 class="questionTitle">' +
          esc(card.q) +
          '</h2><div class="answers">' +
          options.map((o) => "<button>" + esc(o.a) + "</button>").join("") +
          '</div><p id="explain" role="status"></p><button class="cta" hidden id="continue">Continue</button></section></div>',
      );
      all(".answers button").forEach(
        (b, i) =>
          (b.onclick = () => {
            let ok = card.a === options[i].a;
            recordAnswer(card, ok);
            if (!ok) score -= 10;
            tone(ok ? 740 : 180);
            all(".answers button").forEach((el, j) => {
              el.disabled = true;
              if (options[j] === card) {
                el.style.background = "#147864";
                el.style.opacity = 1;
              }
            });
            $("#explain").textContent =
              (ok
                ? "Correct. "
                : "−10 pts · Correct answer: " + card.a + ". ") + card.why;
            $("#continue").hidden = false;
            $("#continue").onclick = () => {
              $("#overlay").remove();
              then(ok);
            };
          }),
      );
    }

    function village(mode, resume = null) {
      const practice = mode === "practice";
      stop();
      game = 8;
      root.style.cssText = theme(8);
      root.innerHTML = '<section id="village"></section>';
      stats.village ??= Clover.fresh();
      try {
        const data = practice
          ? { ...Clover.fresh(), reduceMotion: stats.village.reduceMotion }
          : stats.village;
        const dispose = Clover.village($("#village"), data, {
          practice,
          interior: practice ? null : resume,
          tutorial: (position) =>
            village("practice", practice ? resume : position),
          returnHome: () => {
            if (location.search.includes("tutorial=1")) {
              const target = new URL(location.href);
              target.searchParams.delete("tutorial");
              target.searchParams.set("village", "1");
              history.replaceState(null, "", target.href);
            }
            village(null, resume);
          },
          clinicWins: () =>
            Object.keys(stats.wins).filter(
              (k) => k.startsWith("8/") && stats.wins[k],
            ).length,
          save: practice ? () => {} : save,
          tone: (freq) => {
            if (!stats.village.muted) tone(freq);
          },
          exit: () => configure(8),
          clinic: (free) => {
            if (free) {
              begin(-2);
              $(".back").onclick = village;
            } else configure(8);
          },
        });
        gardenCleanup = () => {
          gardenCleanup = null;
          dispose();
        };
      } catch (err) {
        console.error(err);
        root.innerHTML =
          '<section class="panel"><h2>3D village unavailable</h2><p>Enable WebGL 2 to explore Clover Bay. You can still play the clinic garden.</p><button class="cta" onclick="configure(8)">Clover Clinic</button></section>';
      }
    }
    let gardenCleanup;
    function farm(practiceDone) {
      const names = ["Carrot", "Spinach", "Strawberry"];
      const details = [
        "Beta-carotene in carrots can be converted into vitamin A, which supports vision.",
        "Spinach contains folate, needed for DNA synthesis.",
        "Vitamin C in strawberries helps the body absorb non-haem iron.",
      ];
      const orders = [
        ["Pip", "A crunchy orange root for beta-carotene", 0],
        ["Sunny", "A leafy green for folate", 1],
        ["Maple", "A red fruit for vitamin C", 2],
        ["Pip", "A leafy source of vitamin K for clotting", 1],
        ["Sunny", "A vitamin C fruit to pair with an iron-rich meal", 2],
        ["Maple", "An orange root for vitamin A and night vision", 0],
      ];
      const relaxed = !practiceDone && level === -2;
      if (relaxed) $(".back").onclick = pickYear;
      const farmKey = practiceDone
        ? "practice"
        : relaxed
          ? "free"
          : prefix(chapterIndex) + "/" + level;
      const data = practiceDone
        ? {
            plots: Array(6).fill(null),
            basket: [0, 0, 0],
            water: Array(6).fill(0),
            orders: 0,
            shifts: {},
          }
        : (stats.garden ??= {
            plots: [0, 1, 2, null, null, null],
            basket: [0, 0, 0],
            water: [0, 0, 0, 0, 0, 0],
            orders: 0,
            shifts: {},
          });
      const shift =
        level < 0
          ? { done: [], pts: 0 }
          : (data.shifts[farmKey] ??= { done: [], pts: 0 });
      if (!practiceDone) score = shift.pts;
      if (!practiceDone && !relaxed && isBoss && shift.round) {
        focusDeck = shift.round
          .map((id) => cards.find((c) => c.id === id))
          .filter(Boolean);
      }
      if (!practiceDone && !relaxed && isBoss)
        shift.round = focusDeck.map((c) => c.id);
      const tasks = practiceDone
        ? [null]
        : focusDeck.filter((a) => !shift.done.includes(a.id));
      if (!tasks.length) {
        shift.done = [];
        tasks.push(...focusDeck);
      }
      let selected = 0,
        world = null,
        waiting = false;
      $("#play").innerHTML =
        '<section id="garden"><div class="order"><div class="orderHead"></div><div class="wish"></div></div><div id="meadow"></div><div id="tips" role="status"></div><div class="seeds"></div><button id="deliver"></button></section>';
      const host = $("#meadow");
      const hint = (m) => {
        $("#tips").textContent = m;
      };
      const current = () => orders[data.orders % orders.length];
      const orderName = () => current()[0];
      const nextTip = () => {
        let id = current()[2];
        return data.basket[id]
          ? "Your basket is ready. Deliver to " + orderName() + "."
          : data.plots.includes(id)
            ? "Tap a ripe " + names[id].toLowerCase() + " to pick it."
            : data.plots.includes(-id - 1)
              ? "Tap the sprout to water it."
              : "Choose seeds, then tap empty soil.";
      };
      function draw() {
        if (!practiceDone) save();
        world?.redraw(data.plots, data.orders, data.dusk);
        const [who, request, id] = current();
        $(".orderHead").innerHTML =
          "<span>" +
          who +
          "’s basket</span><span>" +
          (focusDeck.length - tasks.length) +
          " / " +
          focusDeck.length +
          "  ·  " +
          score +
          " pts</span>";
        if (practiceDone)
          $(".orderHead span:last-child").textContent = "Practice";
        if (relaxed)
          $(".orderHead span:last-child").textContent =
            data.orders + " delivered";
        $(".wish").textContent = request;
        $(".seeds").innerHTML = names
          .map(
            (n, i) =>
              '<button aria-pressed="' +
              (selected === i) +
              '">' +
              n +
              " <b>" +
              data.basket[i] +
              "</b></button>",
          )
          .join("");
        all(".seeds button").forEach(
          (b, i) =>
            (b.onclick = () => {
              if (practiceDone && i !== 0) {
                hint("Pip needs a carrot. Choose the orange root.");
                return;
              }
              selected = i;
              hint("Tap empty soil to plant " + names[i].toLowerCase() + ".");
              draw();
            }),
        );
        $("#deliver").disabled = !data.basket[id] || waiting;
        $("#deliver").textContent = data.basket[id]
          ? "Deliver to " + who + "  ›"
          : "Needed  ·  1 " + names[id].toLowerCase();
        all(".bed").forEach((b, i) => {
          const v = data.plots[i];
          b.setAttribute(
            "aria-label",
            (v == null
              ? "Plant " + names[selected]
              : v < 0
                ? (data.water[i] ? "Growing " : "Water ") + names[-v - 1]
                : "Pick " + names[v]) +
              " in bed " +
              (i + 1),
          );
          b.classList.toggle("wet", !!data.water[i]);
          if (!world)
            b.textContent =
              v == null ? "+" : v < 0 ? "🌱" : ["🥕", "🥬", "🍓"][v];
        });
      }
      function tap(i) {
        if (waiting) return false;
        let v = data.plots[i];
        if (
          practiceDone &&
          v == null &&
          (data.plots.some((x) => x !== null) || data.basket[0])
        ) {
          hint(nextTip());
          return false;
        }
        if (v == null) {
          data.plots[i] = -selected - 1;
          hint(
            "Planted " +
              names[selected].toLowerCase() +
              ". Tap the sprout to water.",
          );
        } else if (v < 0) {
          if (data.water[i]) {
            hint("Growing… Try another bed.");
            return false;
          }
          data.water[i] = Date.now() + 3200;
          hint("Watered! Ready in a few seconds.");
        } else {
          data.plots[i] = null;
          data.basket[v]++;
          hint(names[v] + " picked. " + nextTip());
        }
        tone(v == null ? 380 : v < 0 ? 540 : 790);
        draw();
        return true;
      }
      try {
        world = Clover.garden(host, tap, (i) => {
          tone([610, 790, 460][i]);
          hint(
            [
              "Pip loves crunchy carrots.",
              "Sunny likes a leafy lunch.",
              "Maple loves sweet strawberries.",
            ][i],
          );
        });
        const toggle = document.createElement("button");
        toggle.id = "daylight";
        toggle.setAttribute("aria-label", "Toggle evening light");
        const icon = () => {
          toggle.textContent = data.dusk ? "☀" : "☾";
          toggle.setAttribute("aria-pressed", !!data.dusk);
        };
        icon();
        toggle.onclick = () => {
          data.dusk = !data.dusk;
          icon();
          draw();
        };
        if (!practiceDone) $("header div").replaceWith(toggle);
      } catch (e) {
        world?.dispose();
        world = null;
        console.warn(e);
        host.className = "simple";
        host.innerHTML =
          "<p>🌳　🐰　🐥　🌳</p>" +
          Array.from({ length: 6 }, () => '<button class="bed"></button>').join(
            "",
          );
        all(".bed").forEach((b, i) => (b.onclick = () => tap(i)));
      }
      const timer = setInterval(() => {
        for (let i = 0; i < 6; i++)
          if (data.water[i] && Date.now() >= data.water[i]) {
            data.water[i] = 0;
            data.plots[i] = -data.plots[i] - 1;
            hint(names[data.plots[i]] + " is ripe. Tap to pick!");
            draw();
          }
      }, 250);
      gardenCleanup = () => {
        clearInterval(timer);
        world?.dispose();
        gardenCleanup = null;
      };
      $("#deliver").onclick = () => {
        let [who, , id] = current();
        if (waiting || !data.basket[id]) return;
        if (practiceDone) {
          gardenCleanup();
          practiceDone();
          return;
        }
        if (relaxed) {
          data.basket[id]--;
          data.orders++;
          tone(740);
          hint(
            data.orders === 2
              ? "Maple joined the garden!"
              : who + " says thanks! " + details[id],
          );
          draw();
          return;
        }
        waiting = true;
        quiz(tasks[0], orderName() + " · Clinic note", (ok) => {
          waiting = false;
          if (ok) {
            shift.done.push(tasks.shift().id);
            score += 30;
            data.orders++;
            data.basket[id]--;
            if (!tasks.length) {
              delete data.shifts[farmKey];
              gardenCleanup();
              reward();
              return;
            }
            hint(data.orders === 2 ? "Maple joined the garden!" : nextTip());
          } else hint("Keep your crop. Try the case again.");
          shift.pts = score;
          draw();
        });
        const msg = document.createElement("p");
        msg.className = "foodNote";
        msg.textContent =
          data.orders % 6 === 3
            ? "Vitamin K helps the liver make several clotting factors."
            : details[id];
        $("#overlay section").insertBefore(msg, $("#continue"));
      };
      draw();
      hint(nextTip());
    }

    const lessonHints = [
      "Steer, charge the siren and lock a pulse",
      "Read a chart and find the right bed",
      "Unlock a node and connect the circuit",
      "Match a donor to a recipient",
      "Pair medical clues with terms",
      "Place a defender and stop a wave",
      "Fly through two rings",
      "Intercept two microbes",
      "Plant, water and deliver a carrot",
    ];
    function lessonHub() {
      stop();
      game = -1;
      root.style.cssText = "--pop:#bcb1ff";
      root.innerHTML =
        '<header><button class="back" aria-label="Back to arcade"></button><h2>Tutorials</h2><div style="width:44px"></div></header><p class="learnIntro">Practice freely. Your scores and saves stay the same.</p><section id="lessons"></section>';
      $(".back").onclick = home;
      for (const i of [0, 8, 9, 6, 7, 1, 2, 3, 4, 5]) {
        const bay = i === 9,
          k = bay ? 8 : i;
        if (!games[k]) continue;
        const b = document.createElement("button");
        b.style.cssText = theme(k);
        b.innerHTML =
          "<span>" +
          (bay
            ? svg(
                rect(38, 51, 84, 59, 6, "#ffe9ac") +
                  '<path d="M20 59L80 9L140 59Z" fill="#ff8161"/>' +
                  rect(68, 71, 24, 39, 5, "#95523e") +
                  rect(45, 69, 15, 18, 3, "#57bea7") +
                  rect(100, 69, 15, 18, 3, "#57bea7"),
              )
            : art(k)) +
          "</span><div>" +
          (bay ? "Clover Bay" : games[k][0]) +
          "<p>" +
          (bay ? "Explore the village and build a cabin" : lessonHints[i]) +
          "</p></div><b>›</b>";
        b.onclick = () => (bay ? village("practice") : lesson(i));
        $("#lessons").append(b);
      }
    }
    function lesson(i, fromHub = true) {
      stop();
      game = i;
      root.style.cssText = theme(i);
      const back = fromHub ? lessonHub : () => configure(i);
      function shell() {
        root.innerHTML =
          '<header><button class="back" aria-label="Leave tutorial"></button><h2>' +
          games[i][0] +
          '</h2><button class="learnLink" aria-label="Restart tutorial">↻</button></header><section id="lesson"></section>';
        $(".back").onclick = back;
        $(".learnLink").onclick = () => lesson(i, fromHub);
      }
      shell();
      function done() {
        stop();
        shell();
        $("#lesson").innerHTML =
          '<div class="learnWin">' +
          art(i) +
          "<small>Tutorial complete</small><h2>Ready to play?</h2><p>" +
          [
            "Each rescue ends with a case review. Read it before you take the next call.",
            "In a shift, the clock gets shorter each round. A wrong bed costs a life.",
            "Light every branch. A hint costs three turns.",
            "Real transfusions require compatibility testing. This exercise covers ABO and RhD only.",
            "Keep matching to build a streak. A miss resets it.",
            "Tap a placed defender to upgrade it for 50 coins. Save your freeze for a crowd.",
            "Hold your wings inside the ring until it passes. Chain clears for a bigger bonus.",
            "Protect the red cells through three waves. Only tap spiked microbes.",
            "In a clinic run, answer a case to deliver each order. Free garden lets you grow without questions.",
          ][i] +
          '</p></div><button class="go">Play ' +
          games[i][0] +
          '　›</button><button class="again">Replay tutorial</button><button class="library">All tutorials</button>';
        $(".go").onclick = () => configure(i);
        $(".again").onclick = () => lesson(i, fromHub);
        $(".library").onclick = lessonHub;
        tone(850);
      }
      function step(n, total, title, tip, board) {
        window.scrollTo(0, 0);
        $("#lesson").innerHTML =
          '<div class="learnRail">' +
          Array.from(
            { length: total },
            (_, j) => '<i class="' + (j < n ? "lit" : "") + '"></i>',
          ).join("") +
          '</div><div class="coach"><small>Practice　' +
          n +
          " / " +
          total +
          "</small><h2>" +
          title +
          "</h2><p>" +
          tip +
          '</p></div><div class="demo">' +
          board +
          '</div><div class="reply" role="status"></div>';
      }
      function feedback(message, ok = false) {
        $(".reply").textContent = message;
        $(".reply").classList.toggle("good", ok);
        tone(ok ? 720 : 170);
      }
      function ask(
        n,
        total,
        title,
        question,
        answers,
        right,
        why,
        next = done,
        illustrate = () => "",
        used = -1,
      ) {
        step(
          n,
          total,
          title,
          question,
          '<div class="pairs">' +
            answers
              .map(
                (a, k) =>
                  "<button " +
                  (k === used ? "disabled" : "") +
                  ">" +
                  illustrate(k) +
                  (k === used ? "✓ " : "") +
                  a +
                  "</button>",
              )
              .join("") +
            "</div>",
        );
        const buttons = all(".pairs button");
        buttons.forEach(
          (b, k) =>
            (b.onclick = () => {
              const ok = k === right;
              buttons.forEach((x) => (x.disabled = true));
              if (!ok) b.className = "miss";
              buttons[right].className = "hit";
              feedback(
                (ok
                  ? "Correct! "
                  : "−10 practice pts · Correct answer: " +
                    answers[right] +
                    ". ") + why,
                ok,
              );
              $(".reply").insertAdjacentHTML(
                "beforeend",
                '<button class="go">' +
                  (ok ? "Continue" : "Try again") +
                  "</button>",
              );
              $(".go").onclick = ok
                ? next
                : () =>
                    ask(
                      n,
                      total,
                      title,
                      question,
                      answers,
                      right,
                      why,
                      next,
                      illustrate,
                      used,
                    );
              $(".go").scrollIntoView({ block: "nearest" });
            }),
        );
      }
      if (i === 6 || i === 7) {
        const f = document.createElement("iframe");
        f.title = games[i][0] + " practice";
        f.className = "world3d";
        f.src =
          "3d/index.html?" + (i === 6 ? "dive" : "guard") + "&practice&v=2";
        $("#lesson").append(f);
        function receive(e) {
          if (
            e.origin === location.origin &&
            e.source === f.contentWindow &&
            e.data?.type === "orbitPracticeDone"
          )
            done();
        }
        window.addEventListener("message", receive);
        cleanup = () => window.removeEventListener("message", receive);
        return;
      }
      if (i === 8) {
        $("#lesson").innerHTML = '<div id="play"></div>';
        farm(() =>
          ask(
            2,
            2,
            "Pip’s clinic note",
            "The body converts beta-carotene in carrots into which vitamin?",
            ["Vitamin D", "Vitamin A", "Vitamin C", "Vitamin K"],
            1,
            "Vitamin A helps the retina respond to dim light.",
          ),
        );
        return;
      }
      if (i === 1) {
        const beds = ["Liver", "Heart", "Lungs", "Kidneys"];
        ask(
          1,
          2,
          "Tap the matching bed",
          "The chart asks which organ pumps blood through the body.",
          beds,
          1,
          "The heart pumps blood through the pulmonary and systemic circuits.",
          () =>
            ask(
              2,
              2,
              "Read the next chart",
              "Which organs filter blood to produce urine?",
              beds,
              3,
              "Nephrons in the kidneys filter blood and form urine.",
              done,
              portrait,
            ),
          portrait,
        );
      }
      if (i === 3)
        ask(
          1,
          2,
          "Start with the lab",
          "Which ABO antigen is on group A red cells?",
          ["B only", "Both A and B", "A only", "Neither"],
          2,
          "Group A red cells carry A antigen.",
          () =>
            ask(
              2,
              2,
              "Choose red cells for A−",
              "Use only ABO and RhD in this exercise. Which donor bag fits?",
              ["A+", "B−", "O−", "AB+"],
              2,
              "O− red cells lack A, B and D antigens. Real transfusions require compatibility testing.",
              done,
              () => svg(bag()),
            ),
        );
      if (i === 4) {
        const terms = [
          "Glucagon",
          "Insulin",
          "Melatonin",
          "Thyroxine",
          "Aldosterone",
          "Prolactin",
        ];
        ask(
          1,
          2,
          "Tap the matching term",
          "Which pancreatic hormone lowers blood glucose after a meal?",
          terms,
          1,
          "Insulin promotes glucose uptake in muscle and fat.",
          () =>
            ask(
              2,
              2,
              "Keep the streak going",
              "Insulin is matched. Which hormone from pancreatic alpha cells raises blood glucose?",
              terms,
              0,
              "Glucagon stimulates glucose release by the liver.",
              done,
              () => "",
              1,
            ),
        );
      }
      if (i === 2) {
        function circuit(open) {
          step(
            open ? 3 : 1,
            3,
            open ? "Join the two ends" : "Unlock the pink node",
            open
              ? "Tap the middle tile to turn it clockwise. Light the path from left to right."
              : "Tap the locked tile. Answer a question to release it.",
            '<div class="wire"><i></i><button aria-label="' +
              (open ? "Rotate tile" : "Unlock neuron") +
              '">' +
              (open
                ? ""
                : '<svg viewBox="0 0 48 48"><path d="M14 23V15a10 10 0 0 1 20 0v8" fill="none" stroke="#471739" stroke-width="6"/><rect x="7" y="20" width="34" height="24" rx="6" fill="#471739"/></svg>') +
              "</button><i></i></div>",
          );
          const tile = $(".wire button");
          if (open) tile.className = "turn";
          tile.onclick = () => {
            if (!open)
              return ask(
                2,
                3,
                "Release the lock",
                "What carries signals away from the neuron’s cell body?",
                ["Dendrite", "Axon", "Nucleus", "Myelin"],
                1,
                "The axon conducts impulses toward other cells.",
                () => circuit(true),
              );
            tile.disabled = true;
            $(".wire").classList.add("joined");
            feedback("Connected! The signal reached the last node.", true);
            $(".reply").insertAdjacentHTML(
              "beforeend",
              '<button class="go">Continue</button>',
            );
            $(".go").onclick = done;
          };
        }
        circuit(false);
      }
      if (i === 0) {
        function drive(n) {
          const lane = [1, 0, 1, 1][n],
            target = [0, 1, -1, 2][n];
          step(
            n + 1,
            5,
            [
              "Collect a mint kit",
              "Charge your siren",
              "Clear the traffic",
              "Pick up the last kit",
            ][n],
            [
              "Tap ← to steer left. Avoid the amber decoy.",
              "Tap → to collect a second kit. Two kits charge your siren.",
              "Tap Siren to clear traffic for three seconds.",
              "Tap → to collect kit three and reach the patient.",
            ][n],
            '<div class="learnRoad"><img src="' +
              rigSprite.src +
              '" style="left:' +
              (lane * 33.33 + 16.67) +
              '%" alt="Ambulance">' +
              (n === 2
                ? '<b class="car">▰</b>'
                : '<b style="left:' +
                  (target * 33.33 + 16.67) +
                  '%">✚</b><b class="decoy" style="left:' +
                  (target === 2 ? 16.67 : 83.33) +
                  '%">×</b>') +
              '</div><div class="drivePad"><button aria-label="Left">←</button><button ' +
              (n === 2 ? "" : "disabled") +
              ">Siren " +
              (n < 2 ? n + "/2" : n === 2 ? "ready" : "on") +
              '</button><button aria-label="Right">→</button></div>',
          );
          all(".drivePad button").forEach(
            (b, k) =>
              (b.onclick = () => {
                if (k !== [0, 2, 1, 2][n])
                  return feedback(
                    n === 2
                      ? "Use the charged siren to clear the car."
                      : "Follow the mint cross. Amber kits cost 10 points.",
                  );
                tone(540);
                if (n < 3) return drive(n + 1);
                step(
                  5,
                  5,
                  "Lock the pulse",
                  "Tap Lock pulse when the white marker is in the green zone.",
                  '<div class="timing"><i></i></div><button class="go">Lock pulse</button>',
                );
                $(".go").onclick = () => {
                  const r = $(".timing").getBoundingClientRect(),
                    m = $(".timing i").getBoundingClientRect();
                  if (
                    Math.abs(m.left + m.width / 2 - r.left - r.width / 2) >
                    r.width * 0.19
                  )
                    return feedback(
                      "−10 practice pts · Wait for the marker to reach the green zone.",
                    );
                  done();
                };
              }),
          );
        }
        drive(0);
      }
      if (i === 5) {
        const field =
          '<div class="learnField">' +
          svg(
            '<path d="M-10 32H120Q146 32 146 55T120 78H6" fill="none" stroke="#4a728b" stroke-width="14" stroke-linecap="round"/><path d="M-10 32H120Q146 32 146 55T120 78H6" fill="none" stroke="#9fc0cf" stroke-dasharray="3 4"/>' +
              dot(18, 32, 10, "#c8f14e") +
              dot(15, 30, 2, "#29355e") +
              dot(21, 30, 2, "#29355e") +
              '<path d="M16 89Q-4 74 6 69Q12 66 16 73Q22 65 27 70Q34 77 16 89" fill="#ff657e"/>',
            "0 0 160 100",
          ) +
          '<button aria-label="Place defender">+</button></div>';
        function wave(n) {
          step(
            n,
            4,
            ["", "Pick a defender", "Place your cell", "Defend the heart"][n],
            [
              "",
              "Select the rapid-fire Neutrophil. You have 35 coins.",
              "Tap + beside the path. The cell fires automatically.",
              "Start the wave. Tap Freeze while the microbe is on the path.",
            ][n],
            field +
              (n === 1
                ? '<div class="units"><button>Neutrophil<br>35</button><button disabled>Chill cell<br>45</button><button disabled>Blast cell<br>65</button></div>'
                : n === 3
                  ? '<button class="go">Start wave 1</button>'
                  : ""),
          );
          const slot = $(".learnField button");
          if (n === 1) {
            slot.disabled = true;
            $(".units button").onclick = () => wave(2);
          }
          if (n === 2) slot.onclick = () => wave(3);
          if (n === 3) {
            slot.innerHTML = svg(
              dot(80, 60, 56, "#a8fff1") +
                dot(60, 50, 23, "#475baa") +
                dot(97, 65, 24, "#6878cd"),
            );
            slot.disabled = true;
            $(".go").onclick = () => {
              $(".learnField").classList.add("battle");
              $(".go").textContent = "Freeze";
              $(".go").onclick = () => {
                $(".learnField").classList.add("frozen");
                feedback(
                  "Wave stopped! Freeze buys your cells two seconds to attack.",
                  true,
                );
                $(".go").textContent = "Review wave";
                $(".go").onclick = () =>
                  ask(
                    4,
                    4,
                    "Answer the wave question",
                    "How does a neutrophil engulf a bacterium?",
                    ["Osmosis", "Phagocytosis", "Diffusion", "Filtration"],
                    1,
                    "Phagocytosis encloses the bacterium in a membrane-bound compartment.",
                  );
              };
            };
          }
        }
        wave(1);
      }
    }
    let cleanup;

    function theme(i) {
      return (
        "--pop:" + games[i][2] + ";--a:" + games[i][3] + ";--b:" + games[i][4]
      );
    }
    function stop() {
      cleanup?.();
      cleanup = null;
      gardenCleanup?.();
      cancelAnimationFrame(frame);
      active = false;
      paused = false;
      ended = false;
      press = null;
      $("#overlay")?.remove();
      window.scrollTo(0, 0);
    }
    function home() {
      stop();
      game = -1;
      root.innerHTML =
        '<header><div><small style="color:#a997ff">ORBIT</small><h1>Arcade</h1></div><button class="learnLink" onclick="lessonHub()">▶　Tutorials</button></header><div class="grid">' +
        (hosted3D ? [0, 8, 6, 7, 1, 2, 3, 4, 5] : [0, 8, 1, 2, 3, 4, 5])
          .map(
            (i) =>
              '<button class="tile ' +
              (i === 8 ? "farmTile" : "") +
              '" style="' +
              theme(i) +
              '" onclick="configure(' +
              i +
              ')">' +
              art(i) +
              "<div>" +
              (i === 0 ? "<small>Medical courier</small>" : "") +
              "<b>" +
              games[i][0] +
              "</b><span>" +
              (i === 0
                ? "Play  ›"
                : i >= 6
                  ? "3D  ·  " + games[i][1]
                  : games[i][1]) +
              "</span></div></button>",
          )
          .join("") +
        "</div>";
    }
    function openGame(i) {
      stop();
      game = i;
      score = 0;
      prepare();
      root.style.cssText = theme(i);
      root.innerHTML =
        '<header><button class="back" aria-label="Back" onclick="campaign()"></button><h2>' +
        games[i][0] +
        "</h2>" +
        (i < 2
          ? '<button class="pause" aria-label="Pause" onclick="pause()"></button>'
          : '<div style="width:44px"></div>') +
        '</header><div id="play"></div>';
      [race, night, net, blood, links, wars, dive, dive, farm][i]();
    }
    function dive() {
      const f = document.createElement("iframe");
      f.title = games[game][0];
      f.className = "world3d";
      f.src =
        "3d/index.html?" +
        (game === 6 ? "dive" : "guard") +
        (isBoss ? "&boss" : "");
      $("#play").append(f);
    }
    window.addEventListener("message", (e) => {
      if (
        game < 6 ||
        !$(".world3d") ||
        e.source !== $(".world3d").contentWindow ||
        e.origin !== location.origin ||
        e.data?.type !== "orbit3dWin" ||
        ended
      )
        return;
      ended = true;
      score = Number(e.data.score) || 0;
      $(".world3d").remove();
      resolveLevel();
    });
    function wars() {
      let f = document.createElement("iframe");
      f.title = "Microbe Wars";
      f.sandbox = "allow-scripts";
      const payload = ${JSON.stringify(microbe).replace(/</g, '\\u003c')};
      f.srcdoc = payload.replace(
        "<script>",
        () =>
          "<script>window.isBoss=" +
          isBoss +
          ";window.stageIndex=" +
          stageIndex +
          ";window.focusCount=" +
          focusDeck.length +
          ";window.deck=" +
          JSON.stringify(deck).replaceAll("<", "\\u003c") +
          ";",
      );
      $("#play").append(f);
    }
    function hud(a, b) {
      return (
        '<div class="row hud"><span id="a">' +
        a +
        '</span><span id="b">' +
        b +
        "</span></div>"
      );
    }
    function overlay(title, sub, action, fn) {
      root.insertAdjacentHTML(
        "beforeend",
        '<div id="overlay"><section>' +
          art(game) +
          "<h1>" +
          title +
          "</h1><p>" +
          sub +
          '</p><button class="cta" id="again">' +
          action +
          '</button><button class="mini" style="margin-top:10px" onclick="campaign()">Level map</button></section></div>',
      );
      $("#again").onclick = fn;
    }
    function finish(title, sub = "") {
      ended = true;
      active = false;
      records[game] = Math.max(score, records[game]);
      try {
        localStorage.setItem("orbit-v1-" + game, records[game]);
      } catch {}
      tone(480);
      overlay(
        title,
        sub + "<br>Score " + score + " &nbsp; · &nbsp; Best " + records[game],
        ["Run ended", "Shift ended"].includes(title) ? "Try again" : "Continue",
        () =>
          ["Run ended", "Shift ended"].includes(title)
            ? openGame(game)
            : resolveLevel(),
      );
    }
    function pause() {
      if (!active || paused || ended) return;
      paused = true;
      overlay("Paused", "Your run is on hold.", "Resume", () => {
        paused = false;
        $("#overlay").remove();
      });
    }
    document.onvisibilitychange = () => {
      if (document.hidden) pause();
    };
    function animate(fn) {
      active = true;
      let last = performance.now();
      function go(now) {
        if (!paused) fn(Math.min(0.06, (now - last) / 1000));
        last = now;
        if (active) frame = requestAnimationFrame(go);
      }
      frame = requestAnimationFrame(go);
    }
    document.onkeydown = (e) => {
      if (
        active &&
        !paused &&
        press &&
        ["ArrowLeft", "ArrowRight"].includes(e.key)
      )
        press(e.key === "ArrowLeft" ? -1 : 1);
    };
    function race() {
      const route = focusDeck.slice(0, isBoss ? 5 : focusDeck.length),
        goal = isBoss ? 4 : 3;
      let index = 0,
        health = 3,
        cargo = 0,
        lane = 1,
        x = 180,
        objects = [],
        mode = "parked",
        elapsed = 0,
        miles = 0,
        combo = 0,
        charge = 0,
        flare = 0,
        shield = 0,
        invincible = 0,
        notice = "",
        noticeUntil = 0,
        particles = [],
        lastLane = 1;
      const blue = "#69e9ff",
        green = "#50ffbc",
        orange = "#ffbd62",
        pink = "#ff5676";
      const view = $("#play");
      view.innerHTML =
        '<div id="run"><div class="dash"><b id="hearts"></b><b id="delivery"></b><b id="runscore"></b></div><div class="street"><canvas width="540" height="720" aria-label="Ambulance route. Swipe or tap the lane you want."></canvas><div id="toast" aria-live="polite"></div></div><div id="supply"><span id="objective"></span><b id="crates"></b></div><div id="wheel"><button aria-label="Move left"><i></i></button><button id="siren"><strong>Siren</strong><span></span></button><button aria-label="Move right"><i></i></button></div><div id="mission"></div></div>';
      const cv = $("#run canvas"),
        ctx = cv.getContext("2d"),
        dash = $(".dash"),
        message = $("#toast"),
        mission = $("#mission"),
        siren = $("#siren"),
        wheel = $("#wheel");
      ctx.scale(1.5, 1.5);
      let c = ctx;
      const lanes = [104, 180, 256];
      function box(x, y, w, h, f, r = 0) {
        c.fillStyle = f;
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        c.fill();
      }
      function circle(x, y, r, f) {
        c.fillStyle = f;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
      function glow(x, y, r, col) {
        let g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, col);
        g.addColorStop(1, col.slice(0, 7) + "00");
        circle(x, y, r, g);
      }
      function line(points, w, col) {
        c.strokeStyle = col;
        c.lineCap = "round";
        c.lineJoin = "round";
        c.lineWidth = w;
        c.beginPath();
        for (let p of points) c.lineTo(...p);
        c.stroke();
      }
      function cross(x, y, r, col) {
        box(x - r, y - r * 0.32, r * 2, r * 0.64, col, 2);
        box(x - r * 0.32, y - r, r * 0.64, r * 2, col, 2);
      }
      function icon(kind, x, y, col) {
        c.save();
        c.translate(x, y);
        if (kind === 0) cross(0, 0, 11, col);
        if (kind === 1) {
          c.rotate(-0.72);
          box(-10, -3, 20, 6, col);
          for (let k of [-1, 1])
            for (let j of [-1, 1]) circle(k * 10, j * 3, 3.6, col);
        }
        if (kind === 2) {
          line(
            [
              [-12, 1],
              [-6, 1],
              [-3, -9],
              [2, 9],
              [6, -2],
              [9, 1],
              [12, 1],
            ],
            3,
            col,
          );
        }
        if (kind === 3) {
          c.rotate(0.7);
          box(-6, -13, 12, 26, col, 6);
          box(-4, 0, 8, 10, "#27335e", 3);
        }
        c.restore();
      }
      function target() {
        let s = (
          subject +
          " " +
          route[index].q +
          " " +
          route[index].a
        ).toLowerCase();
        if (
          /bone|joint|skull|cartilage|ossification|fracture|sesamoid|syndesmosis/.test(
            s,
          )
        )
          return 1;
        if (/cardia|heart|artery|blood|ecg/.test(s)) return 2;
        if (/pharm|drug|tablet|antibiotic/.test(s)) return 3;
        return 0;
      }
      const kitNames = [
        "First aid",
        "Bone repair",
        "Heart monitor",
        "Medicine",
      ];
      function makeStreet() {
        const layer = document.createElement("canvas");
        layer.width = 540;
        layer.height = 1440;
        c = layer.getContext("2d");
        c.scale(1.5, 1.5);
        box(0, 0, 360, 960, "#16213f");
        for (let k = 0; k < 3; k++)
          box(67 + k * 76, 0, 74, 960, k === 1 ? "#243154" : "#212e50");
        for (let i = 0; i < 480; i++)
          box(
            ((i * 71) % 226) + 67,
            (i * 113) % 960,
            2 + (i % 8),
            1,
            "#bcd8ff09",
          );
        for (let i = 0; i < 960; i += 40)
          for (let x of [141, 217]) box(x, i, 3, 18, "#c5ddff99", 1);
        for (let j = 0; j < 2; j++) {
          c.save();
          if (j) {
            c.translate(360, 0);
            c.scale(-1, 1);
          }
          box(0, 0, 65, 960, ["#0a102b", "#14364c", "#2d1e47"][index % 3]);
          box(42, 0, 20, 960, "#354465");
          box(62, 0, 3, 960, "#70d9ff");
          for (let y = 0; y < 960; y += 32) {
            box(42, y, 20, 1, "#18284b");
            box(58, y, 4, 15, "#ccd7ee");
          }
          for (let i = 0; i < 8; i++) {
            let y = i * 120,
              accent = [blue, "#ff76bd", "#b49cff", green][(i + j + index) % 4];
            if (index % 3 === 1) {
              for (let a = 0; a < 5; a++)
                line(
                  [
                    [5, y + a * 21],
                    [17, y + a * 21 + 4],
                    [34, y + a * 21],
                  ],
                  2,
                  "#26759b",
                );
              box(33, y, 5, 120, "#5395a5");
              box(38, y + 8, 23, 6, green, 2);
              glow(39, y + 10, 34, "#65ffda7a");
              continue;
            }
            if (index % 3 === 2) {
              for (let a = 0; a < 3; a++) {
                circle(20, y + 23 + a * 39, 19, "#172640");
                circle(20, y + 21 + a * 39, 17, "#435489");
                circle(18, y + 18 + a * 39, 13, "#7d6ba0");
                circle(14, y + 15 + a * 39, 7, "#ca92ca");
              }
              box(34, y + 4, 24, 6, orange, 2);
              glow(49, y + 7, 32, "#ffb94a92");
              continue;
            }
            box(-7, y + 9, 49, 99, "#0a1431", 3);
            box(-6, y, 43, 96, "#343766", 4);
            box(-3, y + 3, 37, 72, "#484e7f", 4);
            box(-4, y + 6, 35, 65, "#282951", 2);
            for (let l = 0; l < 3; l++)
              for (let k = 0; k < 4; k++)
                box(
                  l * 10,
                  y + 10 + k * 15,
                  6,
                  10,
                  (l + k * i + j) % 3 === 0 ? accent : "#424f82",
                  1,
                );
            box(-4, y + 78, 38, 3, accent);
            box(34, y + 11, 3, 53, accent);
            if (i % 2 === 0) {
              box(10, y + 24, 36, 36, "#111c39", 7);
              box(13, y + 27, 30, 30, "#713265", 6);
              cross(28, y + 42, 10, "#ffb9db");
              glow(27, y + 42, 32, "#ff386832");
            }
            circle(46, y + 95, 14, "#0b1835");
            circle(46, y + 92, 13, "#0f5665");
            circle(42, y + 87, 9, "#168783");
            circle(49, y + 91, 6, "#22a593");
            box(47, y + 9, 17, 4, "#7388b5", 2);
            box(58, y + 6, 8, 9, "#ecffff", 2);
            glow(65, y + 10, 39, "#30dfff68");
          }
          c.restore();
        }
        for (let y of [164, 644]) {
          box(66, y, 228, 3, "#aecfff66");
          for (let j = 0; j < 13; j++)
            box(72 + j * 17, y + 8, 9, 22, "#c7dbff44");
          box(66, y + 35, 228, 2, "#aecfff66");
        }
        c = ctx;
        return layer;
      }
      let street = makeStreet();
      function vehicle(px, py, hero, type = 0, tilt = 0) {
        c.save();
        c.translate(px, py);
        c.rotate(tilt);
        let hue = hero ? "#f3f6ff" : ["#ff7a54", "#b398ff", "#ffcc6b"][type];
        if (hero) {
          if (shield > 0) {
            glow(0, 2, 69, "#34eeffbb");
            circle(0, 0, 49, "#57ffff31");
          }
          for (let s of [-1, 1]) {
            glow(14 * s, -42, 34, "#b4eeff66");
            line(
              [
                [s * 14, 33],
                [s * 14, 54 + 10 * Math.sin(elapsed * 14)],
              ],
              5,
              shield > 0 ? green : "#ff4b7166",
            );
          }
        }
        if (hero && rigSprite.naturalWidth) {
          box(-22, -28, 48, 71, "#03091fa1", 10);
          c.drawImage(rigSprite, -32, -55, 64, 104);
          for (let k of [-1, 1])
            glow(
              11 * k,
              -28,
              17,
              (k < 0 ? "#ff246d" : "#21faff") +
                (lowMotion || Math.sin(elapsed * 9) * k > 0 ? "d9" : "55"),
            );
          c.restore();
          return;
        }
        box(-24, -30, 49, 75, "#06091d99", 12);
        for (let s of [-22, 16])
          for (let j of [-26, 15]) box(s, j, 7, 16, "#0a1027", 2);
        box(-21, -36, 42, 74, hero ? "#8ba5ce" : "#632d54", 10);
        box(-20, -38, 40, 70, hue, 9);
        box(-17, -36, 34, 3, "#ffffff99", 2);
        box(-17, -24, 34, 16, "#101934", 5);
        box(-14, -21, 28, 5, "#45629b", 2);
        for (let s of [-17, 10]) {
          box(s, -36, 7, 4, "#fffbd0", 2);
          box(s, 30, 7, 5, "#ff3158", 2);
        }
        if (hero) {
          box(-20, 7, 40, 9, "#ff375e");
          box(-15, -2, 30, 29, "#fff", 4);
          cross(0, 12, 10, "#f32e5b");
          box(-19, -12, 38, 9, "#2a395d", 4);
          for (let k of [-1, 1]) {
            let col = k < 0 ? "#ff3257" : "#2ecaff";
            box(10 * k - 7, -11, 14, 7, col, 2);
            if (lowMotion || Math.sin(elapsed * 10) * k > 0)
              glow(10 * k, -8, 26, col + "9a");
          }
        } else {
          box(-15, -4, 30, 20, "#ffffff33", 4);
          box(-16, 17, 32, 11, "#171730", 4);
          box(-11, 31, 22, 3, "#2c2042", 2);
        }
        c.restore();
      }
      function item(o) {
        let px = lanes[o.l],
          py = o.y;
        if (o.car) {
          vehicle(px, py, false, o.type);
          return;
        }
        let col = o.kind === target() ? green : orange;
        glow(px, py, 39, col + "6a");
        box(px - 20, py - 18, 40, 40, "#081731", 11);
        box(px - 20, py - 21, 40, 40, col, 11);
        box(px - 17, py - 18, 34, 34, "#11324b", 9);
        icon(o.kind, px, py - 1, col);
        if (o.kind !== target()) {
          line(
            [
              [px - 5, py - 36],
              [px + 5, py - 26],
            ],
            3,
            orange,
          );
          line(
            [
              [px + 5, py - 36],
              [px - 5, py - 26],
            ],
            3,
            orange,
          );
        }
        if (o.kind === target())
          line(
            [
              [px - 6, py - 30],
              [px, py - 25],
              [px + 6, py - 30],
            ],
            3,
            col,
          );
      }
      function draw() {
        let off = Math.floor(miles % 960);
        c.drawImage(street, 0, off - 960, 360, 960);
        c.drawImage(street, 0, off, 360, 960);
        if (flare > 0) box(0, 0, 360, 480, "#ff4b652f");
        for (let o of objects) item(o);
        for (let p of particles) circle(p.x, p.y, p.life * 6, p.col);
        if (invincible <= 0 || lowMotion || Math.floor(elapsed * 11) % 3)
          vehicle(x, 386, true, 0, lowMotion ? 0 : (lanes[lane] - x) * 0.0027);
        if (mode === "pulse") {
          box(0, 0, 360, 480, "#080e27cf");
          box(16, 108, 328, 252, "#0b172f", 20);
          for (let i = 0; i < 10; i++) box(30 + i * 33, 168, 1, 115, "#253855");
          for (let i = 0; i < 5; i++) box(30, 168 + i * 28, 300, 1, "#253855");
          const center = 55 + zone * 250;
          box(center - band, 166, band * 2, 122, "#1ba98570", 8);
          line(
            [
              [30, 234],
              [center - 31, 234],
              [center - 15, 249],
              [center, 180],
              [center + 10, 269],
              [center + 24, 234],
              [330, 234],
            ],
            3,
            green,
          );
          const pos = 55 + cursor() * 250;
          line(
            [
              [pos, 161],
              [pos, 294],
            ],
            4,
            "white",
          );
          circle(pos, 294, 6, "white");
          c.fillStyle = "white";
          c.font = "900 19px OrbitRound";
          c.textAlign = "center";
          c.fillText("Pulse lock", 180, 144);
          c.font = "900 15px OrbitRound";
          c.fillText("Tap when the line enters green", 180, 327);
        }
      }
      let timer = 0,
        zone = 0.5,
        band = 34,
        phase = 0,
        spawnCount = 0,
        lockout = 0;
      function cursor() {
        return (1 - Math.cos(phase)) * 0.5;
      }
      function say(text, col) {
        message.textContent = text;
        message.style.color = col;
        message.hidden = false;
        noticeUntil = elapsed + 1.28;
      }
      function updateHud() {
        $("#hearts").textContent = "♥".repeat(health) + "♡".repeat(3 - health);
        $("#delivery").textContent =
          (isBoss ? "Convoy " : "Rescue ") + (index + 1) + " / " + route.length;
        $("#runscore").textContent = score + " pts";
        $("#crates").textContent = cargo + " / " + goal;
        $("#objective").textContent = kitNames[target()] + " kits";
        siren.disabled = charge < 2 || shield > 0;
        siren.querySelector("span").textContent =
          shield > 0 ? "Active" : charge === 2 ? "Ready" : charge + " / 2";
      }
      function spark(px, py, col) {
        if (lowMotion) return;
        for (let j = 0; j < 12; j++) {
          let a = (j * Math.PI) / 6;
          particles.push({
            x: px,
            y: py,
            vx: Math.cos(a) * 100,
            vy: Math.sin(a) * 90,
            life: 0.4,
            col,
          });
        }
      }
      function spawn(y) {
        let seq = shuffle([0, 1, 2]);
        if (seq[0] === lastLane && spawnCount % 3 !== 0) seq.unshift(seq.pop());
        lastLane = seq[0];
        spawnCount++;
        objects.push({ y, l: seq[0], kind: target() });
        objects.push({ y, l: seq[1], car: true, type: pick(3) });
        if (isBoss && spawnCount % 2 === 0)
          objects.push({ y, l: seq[2], car: true, type: pick(3) });
        else if (spawnCount % 3 === 0)
          objects.push({ y, l: seq[2], kind: (target() + 1 + pick(3)) % 4 });
      }
      function steer(d) {
        if (active && !paused && mode === "drive") {
          lane = Math.max(0, Math.min(2, lane + d));
          tone(280 + lane * 50);
        }
      }
      press = steer;
      wheel.firstElementChild.onclick = () => steer(-1);
      wheel.lastElementChild.onclick = () => steer(1);
      siren.onclick = () => {
        if (mode !== "drive" || paused || charge < 2) return;
        shield = 3;
        charge = 0;
        tone(880);
        say("Road clear · 3 seconds", blue);
        updateHud();
      };
      let down = null;
      cv.onpointerdown = (e) => {
        if (mode === "drive") {
          down = e.clientX;
          cv.setPointerCapture(e.pointerId);
        }
      };
      cv.onpointerup = (e) => {
        if (mode === "pulse" && !paused) {
          $("#syncPulse").click();
          return;
        }
        if (down === null || paused || mode !== "drive") return;
        const dx = e.clientX - down;
        down = null;
        if (Math.abs(dx) > 20) steer(Math.sign(dx));
        else {
          const r = cv.getBoundingClientRect();
          lane = Math.max(
            0,
            Math.min(
              2,
              Math.round((((e.clientX - r.left) * 360) / r.width - 104) / 76),
            ),
          );
        }
      };
      cv.onpointercancel = () => {
        down = null;
      };
      function report() {
        mode = "review";
        message.hidden = true;
        wheel.hidden = true;
        const card = route[index];
        const fact =
          '<div class="closingArt">' +
          art(0) +
          "</div><small>" +
          esc(subject) +
          " · " +
          esc(chapter) +
          '</small><p class="source">' +
          esc(card.q) +
          "</p><h2>" +
          esc(card.a) +
          "</h2><p>" +
          esc(card.why) +
          "</p>";
        $("#objective").textContent = "Rescue complete";
        $("#crates").textContent = "+100 pts";
        mission.innerHTML =
          '<div class="casefile">' +
          fact +
          '<button class="cta" id="nextCall">' +
          (index + 1 === route.length ? "Finish route" : "Next rescue") +
          "</button></div>";
        $("#nextCall").onclick = () => {
          if (paused || mode !== "review") return;
          if (index + 1 < route.length) {
            index++;
            resetRoad();
            return;
          }
          active = false;
          ended = true;
          records[0] = Math.max(records[0], score);
          try {
            localStorage.setItem("orbit-v1-0", records[0]);
          } catch {}
          resolveLevel();
        };
        window.scrollTo(0, 0);
      }
      function pulse() {
        mode = "pulse";
        timeGate();
        objects = [];
        wheel.hidden = true;
        message.hidden = true;
        mission.innerHTML =
          '<button class="cta" id="syncPulse">Lock pulse</button><p class="center">Arcade timing challenge · Miss −10 pts</p>';
        $("#syncPulse").onclick = () => {
          if (paused || mode !== "pulse" || elapsed < lockout) return;
          if (Math.abs(cursor() - zone) * 250 <= band + 6) {
            score += 100;
            updateHud();
            tone(980);
            report();
          } else {
            score -= 10;
            combo = 0;
            tone(135);
            say("−10 · Aim for the green zone", pink);
            lockout = elapsed + 0.45;
            updateHud();
          }
        };
        function timeGate() {
          phase = 0;
          zone = 0.27 + Math.random() * 0.46;
          band = lowMotion ? 52 : isBoss ? 26 : 38;
          lockout = elapsed + 0.35;
        }
      }
      function resetRoad() {
        mode = "drive";
        cargo = 0;
        objects = [];
        particles = [];
        flare = 0;
        invincible = 0;
        spawnCount = 0;
        lane = 1;
        x = 180;
        shield = 0;
        down = null;
        timer = 3;
        wheel.hidden = false;
        message.hidden = true;
        mission.innerHTML =
          "<p>" +
          ["Hospital district", "Harbour bridge", "Garden road"][index % 3] +
          " · Follow the chevrons. Avoid the ×.</p>";
        street = makeStreet();
        spawn(132);
        spawn(-42);
        updateHud();
        draw();
        window.scrollTo(0, 0);
      }
      function hit(o) {
        let px = lanes[o.l];
        if (o.car && shield > 0) {
          spark(px, o.y, blue);
          return;
        }
        if (o.car || o.kind !== target()) {
          if (invincible > 0) return;
          health--;
          score -= 10;
          combo = 0;
          invincible = 0.7;
          flare = 0.18;
          tone(120);
          spark(px, o.y, pink);
          say(o.car ? "Crash  −10 pts" : "Wrong kit  −10 pts", pink);
          updateHud();
          if (health <= 0) {
            mode = "lost";
            active = false;
            ended = true;
            overlay(
              "Ambulance down",
              score +
                " pts · " +
                index +
                " rescues completed<br>Collect the mint kits marked with a chevron.",
              "Retry route",
              () => openGame(0),
            );
          }
          return;
        }
        cargo++;
        combo++;
        charge = Math.min(2, charge + 1);
        let pts = 10 * Math.min(5, combo);
        score += pts;
        spark(px, o.y, green);
        tone(490 + (combo % 5) * 85);
        say("+" + pts + " pts  ·  ×" + Math.min(combo, 5), green);
        updateHud();
        if (cargo === goal) pulse();
      }
      let redraw = 0;
      function tick(dt) {
        if (mode !== "drive" && mode !== "pulse") return;
        elapsed += dt;
        if (elapsed > noticeUntil) message.hidden = true;
        if (mode === "pulse") {
          phase += dt * (lowMotion ? 1.55 : isBoss ? 3.2 : 2.5);
        } else {
          let speed = Math.min(
            193,
            115 + index * 9 + Math.min(20, combo * 2) + (isBoss ? 27 : 0),
          );
          const travel = dt * speed;
          miles += travel;
          timer += travel;
          if (timer >= 184) {
            timer -= 184;
            spawn(-45);
          }
          x += (lanes[lane] - x) * Math.min(1, dt * 16);
          if (shield > 0) {
            shield -= dt;
            if (shield <= 0) updateHud();
            else
              siren.querySelector("span").textContent =
                shield.toFixed(1) + " s";
          }
          invincible -= dt;
          flare -= dt;
          for (let o of objects) {
            o.y += travel;
            if (shield > 0 && o.car && o.y > 170) {
              o.gone = true;
              spark(lanes[o.l], o.y, blue);
              continue;
            }
            if (
              o.y > 417 &&
              !o.gone &&
              !o.missed &&
              !o.car &&
              o.kind === target()
            ) {
              combo = 0;
              o.missed = true;
            }
            if (o.y > 526) o.gone = true;
            if (
              !o.gone &&
              Math.abs(o.y - 386) < (o.car ? 46 : 34) &&
              Math.abs(lanes[o.l] - x) < (o.car ? 29 : 38)
            ) {
              if (
                o.car &&
                lane !== o.l &&
                Math.abs(lanes[o.l] - x) > 12 &&
                o.y < 377
              )
                continue;
              o.gone = true;
              hit(o);
              if (mode !== "drive") break;
            }
          }
          objects = objects.filter((o) => !o.gone);
          for (let p of particles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
          }
          particles = particles.filter((p) => p.life > 0);
        }
        redraw += dt;
        if (redraw >= 1 / 35 || mode === "lost") {
          redraw %= 1 / 35;
          draw();
        }
      }
      resetRoad();
      mode = "parked";
      overlay(
        isBoss ? "Emergency convoy" : "Pulse Run",
        esc(chapter) +
          " · " +
          route.length +
          " rescues<br><br>Collect mint kits. Dodge traffic and amber decoys. Two kits charge your siren. Time the pulse to finish each stop.",
        "Start engine",
        () => {
          $("#overlay").remove();
          mode = "drive";
          animate(tick);
        },
      );
    }

    function portrait(i) {
      const skin = ["#dc9063", "#ffcb99", "#99593c", "#ffceaa"][i];
      const hair = ["#412844", "#b75e47", "#291f36", "#726c89"][i];
      const cloth = ["#5eddd9", "#bd9afa", "#ff9985", "#85aafe"][i];
      let detail = "";
      if (i === 0) detail = dot(109, 31, 13, hair);
      if (i === 1)
        detail =
          '<path d="M60 47h18v10q-8 9-18 0ZM82 47h18v10q-8 9-18 0ZM78 51h4" fill="none" stroke="#47304e" stroke-width="2.5"/>';
      if (i === 2)
        detail = Array.from({ length: 6 }, (_, j) =>
          dot(
            80 + 24 * Math.cos(3.42 + 0.51 * j),
            53 + 30 * Math.sin(3.42 + 0.51 * j),
            11,
            hair,
          ),
        ).join("");
      if (i === 3)
        detail = '<path d="M70 31Q80 11 100 30Q92 42 70 31" fill="#b0accf"/>';
      return svg(
        rect(14, 24, 132, 88, 18, "#9d96c6") +
          rect(18, 27, 124, 81, 16, "#dfdaf5") +
          rect(25, 33, 110, 52, 18, "#fff4e8") +
          face(skin, hair) +
          detail +
          rect(12, 74, 136, 41, 12, cloth) +
          rect(14, 75, 132, 7, 4, "#ffffff70") +
          rect(30, 90, 100, 8, 4, "#18113f19") +
          dot(41, 81, 7, skin) +
          dot(119, 81, 7, skin) +
          rect(9, 101, 142, 16, 7, "#e4dff9") +
          rect(53, 106, 54, 6, 3, "#9b9bc2"),
        "0 0 160 122",
      );
    }
    function night() {
      const cards = Array.from(
        { length: 12 },
        (_, i) => focusDeck[i % focusDeck.length],
      );
      const stages = ["Evening rounds", "Midnight rounds", "Dawn rounds"];
      const ward = document.querySelector("#play");
      let index = 0,
        correct = 0,
        lives = 3,
        streak = 0,
        bonus = 0,
        answered = false,
        beds = [];
      const total = isBoss ? 12 : Math.min(12, Math.max(4, focusDeck.length));
      const stage = () => Math.floor(index / 4);
      const clock = () => [15, 12, 9][stage()];
      ward.innerHTML =
        "<style>" +
        "#rounds{border-radius:22px;overflow:hidden;background:#1b2039;margin-bottom:12px}" +
        "#skyline{position:relative;padding:14px 15px;display:flex;flex-direction:column;justify-content:center;min-height:82px;isolation:isolate;background:linear-gradient(120deg,#271d4b,var(--sky))}" +
        "#skyline svg{position:absolute;height:100%;right:0;bottom:0;z-index:-2}" +
        '#skyline:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#251f48 28%,transparent 85%);z-index:-1}' +
        "#skyline strong{font-size:clamp(17px,4.8vw,21px)}" +
        "#chart{padding:14px 16px;font-size:clamp(16px,4.4vw,19px);line-height:1.35;overflow-wrap:anywhere}" +
        "#chart .row{margin-bottom:7px;font-size:13px;color:#c8c6eb}" +
        "#wardtimer{height:5px;background:#363958}#wardtimer div{background:#ffcd86;height:100%;transform-origin:left}" +
        "#wardbeds{gap:10px}#wardbeds button{padding:7px 7px 12px;border:1px solid #474563;border-radius:19px;background:linear-gradient(155deg,#393454,#1d223a);display:flex;flex-direction:column;align-items:center}" +
        "#wardbeds svg{height:clamp(65px,13dvh,112px);width:100%;margin-bottom:6px}" +
        "#wardbeds b{font-size:clamp(14px,3.9vw,17px);overflow-wrap:anywhere;width:100%;margin:auto 0;line-height:1.18}" +
        "#wardbeds .matched{background:#143c42;border-color:#65f2cd;color:#a4ffe7;opacity:1}" +
        "#wardbeds .missed{background:#59253f;border-color:#f8909e;color:#ffc6d7;opacity:1}" +
        "#review{margin-top:12px}#review p{color:#e8e8fa;margin-top:6px}" +
        "@media(max-height:700px){#skyline{min-height:62px;padding:8px 13px}#chart{padding:10px 12px}#wardbeds svg{height:68px}}" +
        '</style><div id="rounds"><div id="skyline"></div><div id="chart"><div class="row"><span id="chartnum"></span><span id="lives"></span></div><div id="clue"></div></div><div id="wardtimer"><div></div></div></div><div class="grid" id="wardbeds"></div>' +
        '<div id="review" aria-live="polite"></div>' +
        hud("0 pts", "Bonus +15");
      function show() {
        answered = false;
        bonus = clock();
        const round = stage();
        const sun = [32, 21, 49][round];
        const sky = $("#skyline");
        if (index % 4 === 0) {
          sky.style.setProperty(
            "--sky",
            ["#ae507e", "#47349c", "#c76d59"][round],
          );
          sky.innerHTML =
            svg(
              Array.from({ length: 17 }, (_, j) =>
                dot(
                  (j * 43) % 210,
                  (j * 73) % 61,
                  (j % 3) * 0.5 + 0.5,
                  "#ffffff8f",
                ),
              ).join("") +
                dot(161, sun, 27, "#ffd49c27") +
                dot(161, sun, 17, "#ffe9ab") +
                Array.from({ length: 10 }, (_, j) => {
                  const y = 42 + ((j * 19) % 26);
                  return (
                    rect(22 * j, y, 24, 48, 1, "#30264e") +
                    Array.from({ length: 6 }, (_, k) =>
                      rect(
                        22 * j + 4 + (k % 3) * 6,
                        y + 5 + Math.floor(k / 3) * 9,
                        3,
                        4,
                        0.5,
                        (j + k) % 3 ? "#ffd88b" : "#655487",
                      ),
                    ).join("")
                  );
                }).join("") +
                rect(57, 28, 48, 61, 3, "#332552") +
                rect(78, 34, 6, 18, 1, "#ff758c") +
                rect(72, 40, 18, 6, 1, "#ff758c"),
              "0 0 220 82",
            ) +
            "<small>Ward " +
            (round + 1) +
            " / 3</small><strong>" +
            stages[round] +
            "</strong>";
        }
        $("#chartnum").textContent = "Chart " + (index + 1) + " / " + total;
        $("#lives").textContent =
          lives + " " + (lives === 1 ? "life" : "lives");
        $("#clue").textContent = cards[index].q;
        $("#wardtimer div").style.transform = "scaleX(1)";
        $("#b").textContent = "Bonus +" + clock();
        beds = shuffle([cards[index], ...distractors(cards[index], 3)]);
        $("#wardbeds").innerHTML = beds
          .map(
            (c, i) =>
              "<button>" + portrait((i + round) % 4) + "<b></b></button>",
          )
          .join("");
        all("#wardbeds button").forEach((b, i) => {
          b.querySelector("b").textContent = beds[i].a;
          b.onclick = () => match(i);
        });
        $("#review").innerHTML =
          '<p class="center">Tap the bed with the matching answer.</p>';
        window.scrollTo(0, 0);
      }
      function match(i) {
        if (answered || paused || !active || ended) return;
        answered = true;
        const card = cards[index],
          right = beds[i] === card;
        recordAnswer(card, right);
        let points = 0;
        if (right) {
          correct++;
          points = 20 + Math.ceil(bonus) + Math.min(20, streak * 5);
          score += points;
          streak++;
          tone(550 + Math.min(6, streak) * 72);
        } else {
          lives--;
          score -= 10;
          streak = 0;
          tone(155);
        }
        $("#lives").textContent =
          lives + " " + (lives === 1 ? "life" : "lives");
        $("#a").textContent = score + " pts";
        $("#b").textContent = streak + " in a row";
        all("#wardbeds button").forEach((b, j) => {
          b.disabled = true;
          if (beds[j] === card) b.classList.add("matched");
          else if (i === j) b.classList.add("missed");
        });
        const over = !lives || index + 1 === total;
        const review = $("#review");
        review.innerHTML =
          '<div class="card"><strong></strong><p></p><button class="cta">' +
          (over
            ? "View results"
            : (index + 1) % 4
              ? "Next chart"
              : "Enter next ward") +
          "</button></div>";
        review.querySelector("strong").textContent = right
          ? "Matched! +" + points + " pts"
          : "−10 pts · Correct answer · " + card.a;
        review.querySelector("strong").style.color = right
          ? "#7af5d6"
          : "#ffa6b5";
        review.querySelector("p").textContent = card.why;
        review.querySelector("button").onclick = () => {
          index++;
          if (over)
            finish(
              lives ? "Shift complete" : "Shift ended",
              correct + " of " + index + " charts matched",
            );
          else show();
        };
        review.scrollIntoView({ block: "nearest" });
      }
      show();
      overlay(
        "Night Shift",
        "Match charts to beds before the shift ends. Earn speed bonuses and streak points. Three mistakes end your shift.",
        "Clock in",
        () => {
          $("#overlay").remove();
          animate((dt) => {
            if (answered || bonus <= 0) return;
            const before = Math.ceil(bonus);
            bonus = Math.max(0, bonus - dt);
            if (before !== Math.ceil(bonus))
              $("#b").textContent = "Bonus +" + Math.ceil(bonus);
            $("#wardtimer div").style.transform =
              "scaleX(" + bonus / clock() + ")";
          });
        },
      );
    }

    function net() {
      let moves = 0,
        level = 1;
      const neighbor = (i, d) =>
          [i - 4, i % 4 === 3 ? -1 : i + 1, i + 4, i % 4 ? i - 1 : -1][d],
        rotate = (m) => ((m << 1) & 15) | (m >> 3);
      function build() {
        let gates = new Set([5, 10]),
          gateNumber = 0;
        let size = 12 + level * 4,
          tiles = Array(size).fill(0),
          seen = [0];
        while (seen.length < size) {
          let edges = [];
          for (let i of seen)
            for (let d = 0; d < 4; d++) {
              let n = neighbor(i, d);
              if (n >= 0 && n < size && !seen.includes(n))
                edges.push([i, d, n]);
            }
          let [i, d, n] = edges[pick(edges.length)];
          tiles[i] |= 1 << d;
          tiles[n] |= 1 << ((d + 2) % 4);
          seen.push(n);
        }
        let solution = tiles.slice();
        tiles = tiles.map((m) => {
          for (let i = pick(4); i; i--) m = rotate(m);
          return m;
        });
        if (tiles[0] === solution[0]) tiles[0] = rotate(tiles[0]);
        $("#play").innerHTML =
          hud("Circuit " + level + (isBoss ? "/3" : "/1"), "0 turns") +
          '<div id="circuitPrompt"><small>' +
          esc(subject) +
          '</small>Tap pink nodes to unlock the circuit.</div><div class="net"></div><div class="row hud"><span id="lit"></span><button class="mini" id="hint">Hint · +3 turns</button></div><p class="hint">Rotate a tile to carry the signal from the gold node to every neuron.</p>';
        function draw() {
          let lit = new Set([0]);
          for (let i of lit)
            for (let d = 0; d < 4; d++) {
              let n = neighbor(i, d);
              if (tiles[i] & (1 << d) && tiles[n] & (1 << ((d + 2) % 4)))
                lit.add(n);
            }
          $(".net").innerHTML = tiles
            .map((m, i) => {
              let color = lit.has(i) ? "#68ffda" : "#8393b7",
                s = "";
              for (let d = 0; d < 4; d++)
                if (m & (1 << d))
                  s +=
                    '<g transform="rotate(' +
                    d * 90 +
                    ' 40 40)">' +
                    rect(35, -3, 10, 46, 4, color) +
                    "</g>";
              return (
                '<button aria-label="Rotate ' +
                (i + 1) +
                '" class="' +
                (lit.has(i) ? "on" : "") +
                '">' +
                svg(
                  s +
                    dot(40, 40, 16, "#0d2035") +
                    (gates.has(i)
                      ? dot(40, 40, 17, "#ff82a5") +
                        '<text x="40" y="48" font-size="23" fill="#132040" text-anchor="middle">?</text>'
                      : dot(40, 40, 12, i === 0 ? "#ffcb62" : color) +
                        dot(37, 36, 4, "white")),
                  "0 0 80 80",
                ) +
                "</button>"
              );
            })
            .join("");
          all(".net button").forEach(
            (b, i) =>
              (b.onclick = () => {
                if (gates.has(i)) {
                  const card =
                    focusDeck[
                      ((level - 1) * 2 + gateNumber++) % focusDeck.length
                    ];
                  quiz(card, "Unlock a neuron", (ok) => {
                    if (ok) {
                      gates.delete(i);
                      tiles[i] = solution[i];
                      score += 30;
                    } else {
                      gateNumber--;
                      moves += 3;
                    }
                    draw();
                  });
                  return;
                }
                tiles[i] = rotate(tiles[i]);
                moves++;
                tone(330);
                draw();
              }),
          );
          $("#b").textContent = moves + (moves === 1 ? " turn" : " turns");
          $("#lit").textContent = lit.size + " / " + size + " lit";
          if (!gates.size)
            $("#circuitPrompt").textContent = "Unlocked · Connect every neuron";
          if (lit.size === size && !gates.size) {
            score += Math.max(10, size * 10 - moves * 2);
            if (level === (isBoss ? 3 : 1))
              finish("Fully wired", moves + " turns");
            else
              overlay(
                "Circuit online",
                score + " points",
                "Next circuit",
                () => {
                  $("#overlay").remove();
                  level++;
                  build();
                },
              );
          }
        }
        $("#hint").onclick = () => {
          if (gates.size) {
            all(".net button")[[...gates][0]].click();
            return;
          }
          let i = tiles.findIndex((m, i) => solution[i] !== m);
          if (i >= 0) {
            tiles[i] = solution[i];
            moves += 3;
            draw();
          }
        };
        draw();
      }
      build();
    }
    const types = ["O−", "A−", "B−", "AB−", "O+", "A+", "B+", "AB+"];
    function blood() {
      $("#play").innerHTML = '<div class="panel">' + art(3) + "</div>";
      let rounds = 0,
        correct = 0,
        streak = 0;
      function deal() {
        const card = focusDeck[rounds % focusDeck.length];
        quiz(card, "Lab challenge · +20 points", (bonus) => {
          if (bonus) score += 20;
          matchBlood();
        });
      }
      let lastRecipient;
      function matchBlood() {
        let recipient = lastRecipient ?? pick(7),
          right = shuffle(
            types.map((_, i) => i).filter((i) => (i & recipient) === i),
          )[0];
        let wrong = shuffle(
          types.map((_, i) => i).filter((i) => (i & recipient) !== i),
        );
        let options = shuffle([right, ...wrong.slice(0, 3)]);
        $("#play").innerHTML =
          hud(
            "Round " + ++rounds + "/" + Math.min(10, focusDeck.length),
            score + " pts",
          ) +
          '<div class="panel"><small>Recipient</small><div>' +
          svg(bag()).replace("<svg", '<svg style="height:100px"') +
          "</div><h1>" +
          types[recipient] +
          '</h1></div><h2 class="center">Which red cells match?</h2><p class="hint">Use ABO and RhD only. This is a study game.<br>Real transfusions require compatibility testing.</p><div class="grid">' +
          options
            .map(
              (i) =>
                '<button class="bag">' + svg(bag()) + types[i] + "</button>",
            )
            .join("") +
          '</div><div id="reason"></div>';
        all(".bag").forEach(
          (b, j) =>
            (b.onclick = () => {
              let ok = options[j] === right;
              if (ok) {
                correct++;
                score += 10 + 5 * streak++;
                tone(790);
              } else {
                streak = 0;
                score -= 10;
                tone(155);
              }
              $("#b").textContent = score + " pts";
              all(".bag").forEach((el, k) => {
                el.disabled = true;
                if (options[k] === right) {
                  el.style.background = "#146a61";
                  el.style.opacity = 1;
                }
              });
              let mismatch = ["A", "B", "RhD"]
                .filter((_, k) => options[j] & ~recipient & (1 << k))
                .join(", ");
              $("#reason").innerHTML =
                '<p class="hint">' +
                (ok
                  ? "Correct! " +
                    types[right] +
                    " adds no new A, B or RhD antigens."
                  : "−10 pts · Mismatch for " +
                    mismatch +
                    ". Choose " +
                    types[right] +
                    " here.") +
                '</p><button class="cta">' +
                (!ok
                  ? "Retry recipient"
                  : rounds === Math.min(10, focusDeck.length)
                    ? "Results"
                    : "Next recipient") +
                "</button>";
              lastRecipient = ok ? null : recipient;
              $("#reason button").onclick = () =>
                !ok
                  ? (rounds--, matchBlood())
                  : rounds === Math.min(10, focusDeck.length)
                    ? finish(
                        correct + " / " + rounds + " correct",
                        "Red cell matching",
                      )
                    : deal();
              $("#reason").scrollIntoView({ block: "nearest" });
            }),
        );
        window.scrollTo(0, 0);
      }
      deal();
    }
    function links() {
      let seen = 0,
        mistakes = 0,
        correct = 0;
      const termSet = Array.from(
        new Map(focusDeck.map((d) => [d.a.toLowerCase(), d])).values(),
      );
      const total = Math.min(12, termSet.length);
      function round() {
        const cards = termSet.slice(seen, Math.min(seen + 6, total));
        let choices = shuffle([
          ...cards,
          ...Array.from(
            new Map(
              deck
                .filter(
                  (d) =>
                    !cards.some((c) => c.a.toLowerCase() === d.a.toLowerCase()),
                )
                .map((d) => [d.a.toLowerCase(), d]),
            ).values(),
          ).slice(0, 6 - cards.length),
        ]);
        let combo = 0;
        $("#play").innerHTML =
          hud("", "0 pts") +
          '<div id="pairing" class="panel"></div><div id="matches"></div><div id="explain" class="card"></div>';
        $("#matches").innerHTML = choices
          .map((o) => "<button>" + esc(o.a) + "</button>")
          .join("");
        function turn() {
          const current = termSet[seen];
          $("#pairing").innerHTML =
            "<span>" +
            esc(subject.toUpperCase()) +
            '</span><div class="fact">' +
            esc(current.q) +
            "</div>";
          $("#a").textContent = "Link " + (seen + 1) + " / " + total;
          $("#b").textContent = score + " pts";
          $("#explain").innerHTML =
            "<p>Connect the clue to its term. Each linked term leaves the board.</p>";
          const buttons = all("#matches button");
          buttons.forEach((b, i) => {
            if (b.classList.contains("found")) return;
            b.className = "";
            b.disabled = false;
            b.onclick = () => {
              const ok = choices[i] === current;
              recordAnswer(current, ok);
              if (ok) {
                correct++;
                score += 20 + 5 * combo++;
                tone(680 + 40 * combo);
              } else {
                mistakes++;
                score -= 10;
                combo = 0;
                tone(140);
                b.className = "wrong";
              }
              buttons.forEach((el, k) => {
                el.disabled = true;
                if (choices[k] === current) el.className = "found";
              });
              seen++;
              $("#b").textContent = score + " pts";
              $("#explain").innerHTML =
                '<b style="color:var(--pop)">' +
                (ok
                  ? "Linked · " + combo + " in a row"
                  : "−10 pts · Correct answer · " + esc(current.a)) +
                "</b><p>" +
                esc(current.why) +
                '</p><button id="nextLink" class="cta">' +
                (seen === total
                  ? "See results"
                  : seen % 6 === 0
                    ? "New board"
                    : "Next clue") +
                "</button>";
              $("#nextLink").onclick = () => {
                window.scrollTo(0, 0);
                if (seen === total)
                  finish(
                    mistakes ? "Board complete" : "Perfect links",
                    correct + " of " + total + " correct",
                  );
                else if (seen % 6 === 0) round();
                else turn();
              };
              $("#nextLink").scrollIntoView({ block: "nearest" });
            };
          });
        }
        turn();
      }
      round();
    }

    home();
    if (location.search.includes("lessons=1")) lessonHub();
    else if (location.search.includes("tutorial=1")) village("practice");
    else if (location.search.includes("village=1")) village();
    else if (location.search.includes("garden=1")) {
      configure(8);
      begin(-2);
    }
  </script>
</html>
`;
