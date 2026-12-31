// Whether the hub's answer is a device list this page can use (README "Encryption devices").
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.DeviceList = api;
})(typeof self !== "undefined" ? self : this, () => {
  // The longest name or id this page takes from the hub, or saves.
  const MAX_TEXT = 200;

  // The hub picks these texts: one of another type, or a very long one, could stop a step halfway or fill the browser's storage.
  const isText = (value) => typeof value === "string" && value.length <= MAX_TEXT;
  const isId = (value) => isText(value) && value !== "";
  // Here it only has to be a text. A text that is not a key leaves out that one device later, not the whole list.
  const isKeyText = (value) => typeof value === "string";
  const orNone = (isValid) => (value) => value === null || value === undefined || isValid(value);
  const isRecord = (fields) => (record) => {
    if (!record || typeof record !== "object") return false;
    return Object.entries(fields).every(([name, isValid]) => isValid(record[name]));
  };
  const isDevice = isRecord({
    id: isId,
    name: isText,
    kind: isText,
    state: isText,
    commitment: orNone(isText),
    publicKey: orNone(isKeyText),
    approver: orNone(isRecord({ publicKey: orNone(isText), deviceId: orNone(isText) })),
    replaces: orNone(isId),
    held: orNone(isRecord({ id: isId, publicKey: orNone(isKeyText) })),
    workshopId: orNone(isText),
    lastSeenAt: orNone(isText),
    signedInAt: orNone(isText),
  });
  const isRefusal = isRecord({ id: isId, name: isText, reason: isText, approver: isText });
  // An older hub sends none.
  const isRefusals = orNone((refusals) => Array.isArray(refusals) && refusals.every(isRefusal));
  function isDeviceList(list) {
    if (typeof list?.on !== "boolean" || !orNone(isText)(list.accountId)) return false;
    if (!list.on) return true;
    return Array.isArray(list.devices) && list.devices.every(isDevice) && isRefusals(list.refusals);
  }

  return { isDeviceList, MAX_TEXT };
});
