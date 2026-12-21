import styled from "styled-components";
import { TIMELINE_FILLED_DOT_EDGE_INSET_PX } from "./timelineHelpers";

export const FilledLineStemRoot = styled.span`
    display: block;
    line-height: 0;
    margin-top: -${TIMELINE_FILLED_DOT_EDGE_INSET_PX}px;
    margin-bottom: -${TIMELINE_FILLED_DOT_EDGE_INSET_PX}px;
`;
