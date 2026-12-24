export function whatsappLink(href:string,message:string){
  return href.includes("wa.me/")?`${href.split("?")[0]}?text=${encodeURIComponent(message)}`:href;
}
