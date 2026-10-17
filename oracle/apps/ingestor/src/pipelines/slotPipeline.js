export function startSlotPipeline(connection) {
    connection.onSlotChange((slotInfo) => {
        console.log(`Slot ${slotInfo.slot} | Parent ${slotInfo.parent}`);
    });
}
