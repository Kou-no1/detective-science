const Routes=(function(){
  function parse(hash){const m=/^#case=([A-Za-z0-9_-]+)$/.exec(hash);return m?m[1]:null;}
  function hash(id){if(typeof id!=="string"||!/^[A-Za-z0-9_-]+$/.test(id))throw Error("Invalid case ID");return "#case="+id;}
  function parseSimulation(value){const m=/^#sim=(sim-[a-z0-9-]+)$/.exec(value);return m?m[1]:null;}
  function simulationHash(id){if(typeof id!=="string"||!/^sim-[a-z0-9-]+$/.test(id))throw Error("Invalid simulation ID");return "#sim="+id;}
  function parseCross(value){const m=/^#cross=(cross-[a-z0-9-]+)$/.exec(value);return m?m[1]:null;}
  function crossHash(id){if(typeof id!=="string"||!/^cross-[a-z0-9-]+$/.test(id))throw Error("Invalid cross mission ID");return "#cross="+id;}
  function parseInquiry(value){const m=/^#inquiry=(sim-[a-z0-9-]+)$/.exec(value);return m?m[1]:null;}
  function inquiryHash(id){if(typeof id!=="string"||!/^sim-[a-z0-9-]+$/.test(id))throw Error("Invalid inquiry ID");return "#inquiry="+id;}
  return {parse,hash,parseSimulation,simulationHash,parseCross,crossHash,parseInquiry,inquiryHash};
})();
