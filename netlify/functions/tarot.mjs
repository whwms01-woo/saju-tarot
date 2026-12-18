import { generateGeminiContent } from '../../lib/gemini.mjs';

export default async (req) => {
    try {
        const { cards } = await req.json();

        const prompt = `너는 MZ세대가 좋아하는 트렌디하고 유쾌한 타로 마스터야. 
        사용자가 과거, 현재, 미래를 알아보기 위해 총 3장의 카드를 뽑았어.
        - 과거 카드: '${cards[0]}'
        - 현재 카드: '${cards[1]}'
        - 미래 카드: '${cards[2]}'
        
        각 카드의 상징적 의미(팩트)를 바탕으로 하나의 이어지는 스토리처럼 운세를 해석해 줘. 
        
        조건:
        1. '과거(원인)', '현재(상황)', '미래(결과/조언)' 3가지 카테고리로 나누어 답변할 것.
        2. 각 카테고리의 'desc'는 2~3문장으로 짧고 임팩트 있게 쓸 것.
        3. '~요', '~습니다' 대신 '~함', '~셈', '각' 같은 MZ 인터넷 밈이나 팩폭 말투를 사용할 것.
        4. 추가적으로 이 타로 결과를 바탕으로 사용자를 지켜줄 유니크한 행운 부적('amulet') 정보도 같이 생성해 줘.
        
        반드시 아래 JSON 형식으로만 답변해:
        {
            "past": { "quote": "과거 핵심", "desc": "상세 풀이" },
            "present": { "quote": "현재 핵심", "desc": "상세 풀이" },
            "future": { "quote": "미래 핵심", "desc": "상세 풀이" },
            "amulet": { "keyword": "부적 타이틀 (예: 갓생 생존 부적)", "desc": "부적 상세 설명 (예: 숨만 쉬어도 모든 일이 술술 풀리는 마법 부적임.)", "icon": "부적에 어울리는 단일 이모지 (예: 🔮, 💫, 🪙, ⚡ 등)" }
        }`;

        const jsonResult = await generateGeminiContent(prompt);
        return Response.json(jsonResult);
    } catch (error) {
        console.error('Tarot API Error:', error);
        return Response.json(
            { error: `타로 분석 에러: ${error.message}` },
            { status: 500 }
        );
    }
};

export const config = {
    path: '/api/tarot',
    method: 'POST',
};
