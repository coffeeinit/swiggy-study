import styled from "styled-components";
import { ADD_BUTTON_HEIGHT, ADD_BUTTON_WIDTH } from "./constants";
import { SuperButton } from "@swiggy-private/dls-web-core/dist/components/SuperButton";

export const AddButton = styled(SuperButton)(({ theme }) => ({
    width: ADD_BUTTON_WIDTH,
    minWidth: ADD_BUTTON_WIDTH,
    height: ADD_BUTTON_HEIGHT,
    flexShrink: 0,
    borderRadius: theme.cornerRadius.xSmall,
    border: `1px solid ${theme.colors[theme.colorMode].background_Overlay_Light}`,
    background: theme.colors[theme.colorMode].background_Add_Button,
    boxShadow: theme.elevation[theme.colorMode].button.boxShadow,
}));
