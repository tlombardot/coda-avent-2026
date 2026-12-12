package rover;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class RoverTests {

    private Rover rover;

    @BeforeEach
    void setUp() {
        rover = new Rover();
    }

    private void assertResultForCommands(
            String commands,
            Result expectedResult
    ) {
        assertThat(rover.execute(commands))
                .isEqualTo(expectedResult);
    }

    @Test
    void should_start_at_origin_facing_North() {
        assertResultForCommands("",
                new Result(new Position(0, 0), "N", null)
        );
    }

    @Test
    void should_move_forward_when_facing_North() {
        assertResultForCommands("M",
                new Result(new Position(0, 1), "N", "DANGER")
        );
    }

    @Test
    void should_turn_right_and_move_east() {
        assertResultForCommands("RM",
                new Result(new Position(1, 0), "E", "DANGER")
        );
    }

    @Test
    void should_turn_left_and_move_west() {
        assertResultForCommands("LM",
                new Result(new Position(-1, 0), "W", "DANGER")
        );
    }

    @Test
    void should_move_backward_correctly_when_facing_North() {
        assertResultForCommands("B",
                new Result(new Position(0, -1), "N", "DANGER")
        );
    }

    @Test
    void should_follow_a_complex_sequence_of_commands() {
        assertResultForCommands("MMRMMLM",
                new Result(new Position(2, 3), "N", "DANGER")
        );
    }

    @Test
    void teleportation_should_reset_position_to_origin() {
        assertResultForCommands("MMRMMT",
                new Result(new Position(0, 0), "E", "SAFE")
        );
    }

    @Test
    void scanning_should_not_change_the_position() {
        assertResultForCommands("MMS",
                new Result(new Position(0, 2), "N", "DANGER")
        );
    }
}
