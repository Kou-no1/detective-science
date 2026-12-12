const Routes=(function(){
  function parse(hash){const m=/^#case=([A-Za-z0-9_-]+)$/.exec(hash);return m?m[1]:null;}
  function hash(id){if(typeof id!=="string"||!/^[A-Za-z0-9_-]+$/.test(id))throw Error("Invalid case ID");return "#case="+id;}
  function parseSimulation(value){const m=/^#sim=(sim-[a-z0-9-]+)$/.exec(value);return m?m[1]:null;}
  function simulationHash(id){if(typeof id!=="string"||!/^sim-[a-z0-9-]+$/.test(id))throw Error("Invalid simulation ID");return "#sim="+id;}
  return {parse,hash,parseSimulation,simulationHash};
})();
