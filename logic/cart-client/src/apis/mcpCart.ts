import { ReviewedCartApiResponse } from "@swiggy-private/cart-types";
import { HTTP_METHODS, makeDownstreamApiCall, Response, SwgyHeaderKeysList } from "@swiggy-private/checkout-core";

// The assistant's cart lives under this channel; only this call sends it.
const MCP_CHANNEL = "mcp";

const ENDPOINT = {
    GET_CART: "/api/v3/get-cart",
};

const MCP_CHANNEL_HEADERS = { [SwgyHeaderKeysList.xChannel]: MCP_CHANNEL };

// The copy reads checkout's snake_case keys, so the response is returned as sent.
const SEND_RAW_RESPONSE = false;
const TRANSFORM_TO_CAMEL_CASE = false;

export function getMcpCart(apiHost: string): Promise<Response<ReviewedCartApiResponse>> {
    return makeDownstreamApiCall<ReviewedCartApiResponse>(
        {
            apiHost,
            endpoint: ENDPOINT.GET_CART,
            options: { method: HTTP_METHODS.GET, headers: MCP_CHANNEL_HEADERS },
        },
        SEND_RAW_RESPONSE,
        TRANSFORM_TO_CAMEL_CASE,
    );
}
