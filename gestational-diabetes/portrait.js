"use strict";
const portraitDialog = document.getElementById("portraitDialog");
const openPortrait = document.getElementById("openPortrait");
openPortrait.addEventListener("click", () => portraitDialog.showModal());
document.getElementById("closePortrait").addEventListener("click", () => portraitDialog.close());
portraitDialog.addEventListener("close", () => openPortrait.focus());
