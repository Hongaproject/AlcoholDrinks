import styled from "styled-components";
import { color } from "../styles/theme";

// 상품의 awards 배열 형식 (첫 번째 항목이 목록에 표시됨)
// { type, label, note, year, title, detail }
// type: award(수상), rank(순위), master(식품명인)
const TYPE_COLOR = {
    award: { background: "#f5c84b", text: color.ink, accent: "#8a5a00" },
    rank: { background: color.navy, text: color.white, accent: color.navy },
    master: { background: "#1f6b4a", text: color.white, accent: "#1f6b4a" },
};

export const hasAward = (item) =>
    (item.awards || []).some(({ type }) => type === "award");

const Badge = styled.span`
    position: absolute;
    top: 0;
    left: 16px;
    z-index: 1;
    padding: 10px 10px 9px;
    border-radius: 0 0 6px 6px;
    color: ${({ $type }) => TYPE_COLOR[$type].text};
    background: ${({ $type }) => TYPE_COLOR[$type].background};
    font-size: 14px;
    font-weight: 700;
    line-height: 1.25;
    text-align: center;
    white-space: nowrap;
    pointer-events: none;

    small {
        display: block;
        font-size: 12px;
        font-weight: 500;
    }

    @media (max-width: 520px) {
        left: 10px;
        padding: 7px 8px;
        font-size: 13px;
    }
`;

// 목록 카드에 거는 책갈피 표시
export function AwardBadge({ awards }) {
    const main = awards?.[0];
    if (!main || !TYPE_COLOR[main.type]) return null;

    return (
        <Badge $type={main.type}>
            {main.label}
            {main.note && <small>{main.note}</small>}
        </Badge>
    );
}

const TableBox = styled.section`
    margin-top: 48px;

    h2 {
        margin-bottom: 12px;
        font-size: 22px;
        font-weight: 600;
    }
    table {
        width: 100%;
        border-collapse: collapse;
        font-size: 17px;
        line-height: 1.5;
        text-align: left;
        word-break: keep-all;
    }
    th,
    td {
        padding: 14px 20px 14px 0;
        border-top: 1px solid ${color.border};
        vertical-align: top;
    }
    tr:last-child > * {
        border-bottom: 1px solid ${color.border};
    }
    th {
        width: 90px;
        font-weight: 700;
        white-space: nowrap;
    }
    td:last-child {
        padding-right: 0;
        font-weight: 600;
    }

    @media (max-width: 520px) {
        table {
            font-size: 15px;
        }
        th {
            width: 48px;
        }
        th,
        td {
            padding-right: 12px;
        }
    }
`;

// 상세 페이지의 수상·인증 표
export function AwardTable({ awards }) {
    if (!awards?.length) return null;

    return (
        <TableBox aria-labelledby="award-title">
            <h2 id="award-title">수상 및 인증</h2>
            <table>
                <tbody>
                    {awards.map(({ type, year, title, detail }) => (
                        <tr key={`${year}-${title}-${detail}`}>
                            <th
                                scope="row"
                                style={{ color: TYPE_COLOR[type]?.accent }}
                            >
                                {year || "명인"}
                            </th>
                            <td>{title}</td>
                            <td>{detail}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </TableBox>
    );
}
