const Routes=(function(){
  function parse(hash){const m=/^#case=([A-Za-z0-9_-]+)$/.exec(hash);return m?m[1]:null;}
  function hash(id){if(typeof id!=="string"||!/^[A-Za-z0-9_-]+$/.test(id))throw Error("Invalid case ID");return "#case="+id;}
  return {parse,hash};
})();
