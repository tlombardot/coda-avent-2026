package workshop.event;

import java.time.LocalDateTime;

import static workshop.TimeFormatter.formatTime;

public record RepairEvent(
        LocalDateTime timestamp,
        String elf,
        String object
) implements WorkshopEvent {

    @Override
    public String toString() {
        return "[" + formatTime(timestamp) + "] "
                + elf + " a réparé 1 " + object;
    }
}
