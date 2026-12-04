import { useEffect, useReducer } from "react";
//#region src/up-migrations/react.ts
const initialState = {
	success: false,
	error: void 0
};
const reducer = (state, action) => {
	switch (action.type) {
		case "migrating": return { ...initialState };
		case "migrated": return {
			...initialState,
			success: action.payload
		};
		case "error": return {
			...initialState,
			error: action.payload
		};
		default: return state;
	}
};
/** @internal Runs `migrate` once, when the component mounts, and reports how it went */
function useMigrationsState(migrate) {
	const [state, dispatch] = useReducer(reducer, initialState);
	useEffect(() => {
		dispatch({ type: "migrating" });
		migrate().then(() => {
			dispatch({
				type: "migrated",
				payload: true
			});
		}).catch((error) => {
			dispatch({
				type: "error",
				payload: error
			});
		});
	}, []);
	return state;
}
//#endregion
export { useMigrationsState };
