export const auctionLabels={
  auction_bid:'Giữ tiền đấu giá',auction_refund:'Hoàn tiền vượt giá',
  auction_claim:'Nhận xe đấu giá',auction_fix:'Phục chế xe',market_buy:'Mua từ chợ',
  market_sale:'Bán qua chợ',buy:'Mua xe',order:'Đặt xe',sell:'Bán cho đại lý'
};
export function dealerPrice(price,kit){
  return Math.floor(price*(kit?.auction?.restored?76:60)/100);
}
export function bidStatus(profile,lot,now){
  const amount=lot.mine?lot.next-lot.step:lot.next;
  const resale=dealerPrice(lot.price,{auction:{restored:true}});
  const reason=lot.mine?'Bạn đang dẫn giá':now>=lot.ends?'Đang chốt phiên':
    lot.pending?'Nhận xe phiên trước':profile.active?'Hoàn thành chuyến trước':
    lot.revision!==profile.revision?'Cần cập nhật ví':profile.owned.includes(lot.model)?'Đã sở hữu mẫu xe này':
    profile.xp<lot.xp?'Cần '+lot.xp+' XP':lot.next>lot.price?'Đã đạt giá trần':
    profile.balance<lot.next?'Không đủ tiền':'';
  return {reason,amount,resale,profit:resale-amount-lot.repair};
}
