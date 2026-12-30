import OmFileFormat from "../node_modules/@openmeteo/file-format-wasm/dist/om_file_format.web.js";
import modul from "../node_modules/@openmeteo/file-format-wasm/dist/om_file_format.web.wasm";

export default () => OmFileFormat({
  instantiateWasm(imports, klar) {
    const inst = new WebAssembly.Instance(modul, imports);
    klar(inst, modul);
    return inst.exports;
  },
});
