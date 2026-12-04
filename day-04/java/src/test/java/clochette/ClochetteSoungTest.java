package clochette;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;

public class ClochetteSoungTest {
    @Test
    public void testClochetteSoung() {
        ClochetteSoung cs = new ClochetteSoung();
        assertThat(cs.soung(10000)).isEqualTo("DING");
    }
}
