import { generateGeminiContent } from '../../lib/gemini.mjs';

export default async (req) => {
    try {
        const { name, region, birthDate, birthTime } = await req.json();

        const prompt = `너는 팩트폭력을 날리면서도 유쾌하게 사주를 봐주는 MZ 도사야.
        사용자 정보:
        - 이름: ${name || '익명'}
        - 사는 지역(태어난 곳): ${region || '모름'}
        - 생년월일: ${birthDate || '모름'}
        - 태어난 시간: ${birthTime || '모름'}
        
        이 정보를 바탕으로 이 사람의 올해 사주(운세)를 풀이해 줘.
        
        조건:
        1. '올해의 총운', '연애운', '금전운' 3가지 카테고리로 나누어 답변할 것.
        2. 각 카테고리의 'desc'는 2~3문장으로 짧고 임팩트 있게 쓸 것.
        3. 킹받지만 반박할 수 없는 유쾌한 말투를 사용할 것 (~임, ~셈, ~각 등).
        4. 추가적으로 이 사주 결과를 바탕으로 사용자를 지켜줄 유니크한 행운 부적('amulet') 정보도 같이 생성해 줘.
        
        반드시 아래 JSON 형식으로만 답변해:
        {
            "today": { "quote": "올해의 총운 핵심", "desc": "상세 풀이" },
            "love": { "quote": "연애운 핵심", "desc": "상세 풀이" },
            "wealth": { "quote": "금전운 핵심", "desc": "상세 풀이" },
            "amulet": { "keyword": "부적 타이틀 (예: 돈벼락 장착)", "desc": "부적 상세 설명 (예: 올해 지갑에 돈 마를 날이 없는 금전 만만세 부적임.)", "icon": "부적에 어울리는 단일 이모지 (예: 💸, 🛡️, 💎 등)" }
        }`;

        const jsonResult = await generateGeminiContent(prompt);
        return Response.json(jsonResult);
    } catch (error) {
        console.error('Saju API Error:', error);
        return Response.json(
            { error: `사주 분석 에러: ${error.message}` },
            { status: 500 }
        );
    }
};

export const config = {
    path: '/api/saju',
    method: 'POST',
};
