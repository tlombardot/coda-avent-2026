package workshop;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class TimeFormatter {
    private final Clock clock;

    public TimeFormatter(Clock clock) {
        this.clock = clock;
    }

    public Clock getClock() {
        return clock;
    }

    private static final DateTimeFormatter LOG_TIME_FORMAT =
            DateTimeFormatter.ofPattern("HH:mm:ss");

    
    public static String formatTime(LocalDateTime timestamp) {
        return timestamp.format(LOG_TIME_FORMAT);
    }
}
