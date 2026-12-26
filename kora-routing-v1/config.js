// Enable each destination only AFTER its exact Pages URL and release have
// independently been verified and the owner has authorized the handover.
Object.defineProperty(window,'KORA_ROOT_ROUTE_READY',{
  value:Object.freeze({warehouse:false,master:false}),
  writable:false,configurable:false
});
