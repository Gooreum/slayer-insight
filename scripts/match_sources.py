"""Link observed public passages to exact review IDs without publishing full texts."""
fragments = {
 'update':'does it just update all the time',
 'version':'stuck in checking version',
 'ad':'watch ads 3x',
 'offline':'it doesn\'t work without internet',
 'background':'백그라운드 실행이 안돼요',
 'progress':'전에 깨던 스테이지를 못 깨요',
 'reward':'막힌다고 해도 방치 하면',
 'gold':'insufficient golds',
 'email':'이메일 변경 기능',
 'skill':'별모래 스킬',
 'remove':'spend on its to remove ads',
 'level':'Nice level up system',
 'adMismatch':'Definitely not like the ad',
 'praise':'would highly recommend',
}
def link(body,rid):
    for key,phrase in fragments.items():
        if phrase.casefold() in body.casefold():
            print('MATCH', key, rid)
