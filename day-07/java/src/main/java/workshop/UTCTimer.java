package workshop;

import java.time.Clock;
import java.time.LocalDateTime;

/**
 * UTCTimer
 */
public class UTCTimer implements Timer {

    @Override
    public LocalDateTime now(){
        return LocalDateTime.now(Clock.systemUTC());
    }
}
