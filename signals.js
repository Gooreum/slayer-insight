// Annual embeddings nominate a topic. Count it only with evidence in the visible excerpt.
const evidenceRules={
 A:/update loop|stuck.{0,20}(update|version|patch)|can't update|keeps updating|업데이트.{0,12}(반복|안됨|멈춤|오류)|패치 오류|更新でき/,
 B:/lost.{0,15}(save|account|progress)|can't (log|sign) in|account recovery|계정.{0,12}(복구|날아|분실|연동|사라)|로그인.{0,10}(안|실패)|アカウント.{0,10}(消|復旧)/,
 C:/crash|freez|won.t load|stuck.{0,8}load|loading.{0,15}(long|forever)|laggy|disconnect|튕|멈추|멈춤|무한로딩|접속.{0,6}안|꺼져|起動しない|落ちる|stürzt/,
 D:/too small|hard to read|screen flash|tiny button|글씨.{0,8}작|버튼.{0,10}(작|안 눌)|가독성|明滅/,
 E:/not enough (gold|gems|diamonds)|insufficient (gold|gems)|more (gems|diamonds)|보상.{0,8}(적|부족|누락)|다이아.{0,10}(부족|어케)|재화.{0,6}부족/,
 F:/difficulty spike|too hard|stuck (at|on)|progress.{0,16}slow|slow.{0,12}progress|too grindy|excessive grind|takes forever|난이도.{0,8}(어렵|높|급)|성장.{0,8}(느리|막)|못 깨|막혀|難しすぎ/,
 G:/drop rate|bad rng|rigged|gacha.{0,12}(bad|rate)|확률.{0,12}(낮|조작|극악|너무)|確率.{0,8}低/,
 H:/pay.?to.?win|p2w|too expensive|overpriced|cash grab|money grab|과금.{0,10}(유도|심해|심하|필수)|현질.{0,8}(유도|필수)|課金必須|zu teuer/,
 I:/refund|charged twice|purchase.{0,12}(missing|failed)|환불|결제.{0,10}(오류|안|누락)|返金/,
 J:/too many ads|forced ads|have to watch ads|too much ads|ads.{0,10}(broken|not working)|광고.{0,10}(많|강제|오류|안 나|안나)|広告.{0,8}多/,
 K:/fake ads?|false advert|misleading ad|not like.{0,8}ad\b|does not match.{0,8}ad\b|광고.{0,8}(다르|다름|달라|사기)|広告.{0,6}違/,
 L:/without internet|need.{0,10}offline|not offline|can.t play offline|no longer play offline|offline rewards?|오프라인.{0,10}(보상|안|없)|방치 보상|オフライン報酬/,
 M:/how (do i|to) (get|unlock|equip)|which (weapon|skill)|어떻게 (얻|키우)|어디서 얻|뭐.{0,6}키워/,
 N:/please add|wish.{0,15}(add|more)|추가.{0,8}(주세요|해줘|부탁)|実装して/,
 O:/translation|add.{0,12}language|번역.{0,8}(안|오류|이상)|日本語.{0,8}(おかし|対応)/,
 T:/too repetitive|gets repetitive|too much grind|반복.{0,12}(지루|힘)|숙제.{0,8}(많|줄)/,
 V:/chat ban|채팅.{0,8}(정지|제재)/
};
function annualReview(d){
 const edited=reconcile(d);
 if(edited.initial)return edited;
 const excerpt=d.excerpt.toLowerCase();
 const hits=Object.keys(evidenceRules).filter(k=>evidenceRules[k].test(excerpt));
 const chosen=d.codes.find(k=>hits.includes(k))||hits[0];
 return {...d,codes:[chosen||'R']}
}
